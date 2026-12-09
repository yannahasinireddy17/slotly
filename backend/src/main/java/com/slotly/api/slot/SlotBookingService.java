package com.slotly.api.slot;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

import com.slotly.api.common.ApiException;
import com.slotly.api.config.DeliverySlotProperties;
import com.slotly.api.domain.BookingStatus;
import com.slotly.api.domain.DeliverySlotEntity;
import com.slotly.api.domain.ParcelEntity;
import com.slotly.api.domain.ParcelStatus;
import com.slotly.api.domain.NotificationEntity;
import com.slotly.api.domain.SlotBookingEntity;
import com.slotly.api.repository.DeliverySlotRepository;
import com.slotly.api.repository.NotificationRepository;
import com.slotly.api.repository.ParcelRepository;
import com.slotly.api.repository.SlotBookingRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SlotBookingService {

    private final DeliverySlotRepository slotRepository;
    private final SlotBookingRepository bookingRepository;
    private final ParcelRepository parcelRepository;
    private final DeliverySlotProperties slotProperties;
    private final NotificationRepository notificationRepository;

    public SlotBookingService(
            DeliverySlotRepository slotRepository,
            SlotBookingRepository bookingRepository,
            ParcelRepository parcelRepository,
            DeliverySlotProperties slotProperties,
            NotificationRepository notificationRepository) {
        this.slotRepository = slotRepository;
        this.bookingRepository = bookingRepository;
        this.parcelRepository = parcelRepository;
        this.slotProperties = slotProperties;
        this.notificationRepository = notificationRepository;
    }

    @Transactional(readOnly = true)
    public List<SlotResponse> available(LocalDate from, LocalDate to) {
        LocalDate today = LocalDate.now();
        LocalDate start = from == null ? today : from;
        LocalDate end = to == null ? start.plusDays(slotProperties.daysAhead()) : to;
        if (start.isBefore(today) || end.isBefore(start) || end.isAfter(start.plusDays(31))) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Choose a date range within 31 days from today.");
        }
        LocalTime now = LocalTime.now();
        return slotRepository
                .findAllByDeliveryDateBetweenAndActiveTrueOrderByDeliveryDateAscStartTimeAsc(start, end)
                .stream()
                .filter(slot -> !slot.getDeliveryDate().equals(today) || slot.getStartTime().isAfter(now))
                .map(this::slotResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> bookings(UUID customerId) {
        return bookingRepository.findAllByCustomerIdOrderByCreatedAtDesc(customerId).stream()
                .map(booking -> response(booking, findSlot(booking.getSlotId())))
                .toList();
    }

    @Transactional
    public BookingResponse book(UUID customerId, BookingRequest request) {
        ParcelEntity parcel = lockParcel(request.parcelId(), customerId);
        ensureBookable(parcel);
        if (bookingRepository.findLockedByParcelIdAndStatus(parcel.getId(), BookingStatus.ACTIVE).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "This parcel already has an active delivery booking.");
        }

        DeliverySlotEntity slot = lockSlot(request.slotId());
        ensureSlotAvailable(slot);
        slot.reserve();
        SlotBookingEntity booking = bookingRepository.save(
                new SlotBookingEntity(parcel.getId(), customerId, slot.getId()));
        notificationRepository.save(new NotificationEntity(
                customerId,
                "BOOKING_CONFIRMED",
                "Delivery slot confirmed",
                "Your parcel delivery slot has been booked."));
        return response(booking, slot);
    }

    @Transactional
    public BookingResponse reschedule(UUID customerId, UUID bookingId, RescheduleRequest request) {
        SlotBookingEntity bookingReference = bookingRepository.findByIdAndCustomerId(bookingId, customerId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Booking was not found."));
        lockParcel(bookingReference.getParcelId(), customerId);
        SlotBookingEntity current = bookingRepository.findLockedByIdAndCustomerId(bookingId, customerId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Booking was not found."));
        ensureActive(current);

        UUID requestedSlotId = request.slotId();
        if (requestedSlotId.equals(current.getSlotId())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Choose a different delivery slot.");
        }
        Map<UUID, DeliverySlotEntity> lockedSlots = lockSlots(current.getSlotId(), requestedSlotId);
        DeliverySlotEntity oldSlot = lockedSlots.get(current.getSlotId());
        DeliverySlotEntity newSlot = lockedSlots.get(requestedSlotId);
        ensureSlotAvailable(newSlot);

        oldSlot.release();
        newSlot.reserve();
        current.changeStatus(BookingStatus.RESCHEDULED);
        bookingRepository.saveAndFlush(current);
        SlotBookingEntity replacement = bookingRepository.save(
                new SlotBookingEntity(current.getParcelId(), customerId, newSlot.getId()));
        notificationRepository.save(new NotificationEntity(
                customerId,
                "BOOKING_RESCHEDULED",
                "Delivery slot updated",
                "Your parcel delivery slot has been rescheduled."));
        return response(replacement, newSlot);
    }

    @Transactional
    public BookingResponse cancel(UUID customerId, UUID bookingId) {
        SlotBookingEntity bookingReference = bookingRepository.findByIdAndCustomerId(bookingId, customerId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Booking was not found."));
        lockParcel(bookingReference.getParcelId(), customerId);
        SlotBookingEntity booking = bookingRepository.findLockedByIdAndCustomerId(bookingId, customerId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Booking was not found."));
        ensureActive(booking);
        DeliverySlotEntity slot = lockSlot(booking.getSlotId());
        slot.release();
        booking.changeStatus(BookingStatus.CANCELLED);
        notificationRepository.save(new NotificationEntity(
                customerId,
                "BOOKING_CANCELLED",
                "Delivery booking cancelled",
                "Your delivery slot booking has been cancelled."));
        return response(booking, slot);
    }

    private ParcelEntity lockParcel(UUID parcelId, UUID customerId) {
        return parcelRepository.findLockedByIdAndOwnerId(parcelId, customerId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Parcel was not found."));
    }

    private void ensureBookable(ParcelEntity parcel) {
        if (parcel.getStatus() == ParcelStatus.DELIVERED || parcel.getStatus() == ParcelStatus.CANCELLED) {
            throw new ApiException(HttpStatus.CONFLICT, "A delivery slot cannot be booked for this parcel.");
        }
    }

    private void ensureActive(SlotBookingEntity booking) {
        if (booking.getStatus() != BookingStatus.ACTIVE) {
            throw new ApiException(HttpStatus.CONFLICT, "Only active bookings can be changed.");
        }
    }

    private DeliverySlotEntity lockSlot(UUID slotId) {
        return slotRepository.findLockedById(slotId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Delivery slot was not found."));
    }

    private Map<UUID, DeliverySlotEntity> lockSlots(UUID oldSlotId, UUID newSlotId) {
        List<UUID> ids = List.of(oldSlotId, newSlotId).stream().distinct().sorted(Comparator.naturalOrder()).toList();
        Map<UUID, DeliverySlotEntity> slots = slotRepository.findAllLockedByIds(ids).stream()
                .collect(Collectors.toMap(DeliverySlotEntity::getId, Function.identity()));
        if (slots.size() != ids.size()) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Delivery slot was not found.");
        }
        return slots;
    }

    private void ensureSlotAvailable(DeliverySlotEntity slot) {
        if (!slot.isActive()
                || slot.getDeliveryDate().isBefore(LocalDate.now())
                || (slot.getDeliveryDate().equals(LocalDate.now())
                    && !slot.getStartTime().isAfter(LocalTime.now()))) {
            throw new ApiException(HttpStatus.CONFLICT, "This delivery slot is no longer available.");
        }
        if (slot.getAvailableCapacity() <= 0) {
            throw new ApiException(HttpStatus.CONFLICT, "This delivery slot is full.");
        }
    }

    private DeliverySlotEntity findSlot(UUID slotId) {
        return slotRepository.findById(slotId)
                .orElseThrow(() -> new IllegalStateException("Booking delivery slot is missing."));
    }

    private SlotResponse slotResponse(DeliverySlotEntity slot) {
        return new SlotResponse(
                slot.getId(),
                slot.getDeliveryDate(),
                slot.getStartTime(),
                slot.getEndTime(),
                slot.getCapacity(),
                slot.getBookedCount(),
                slot.getAvailableCapacity());
    }

    private BookingResponse response(SlotBookingEntity booking, DeliverySlotEntity slot) {
        return new BookingResponse(
                booking.getId(),
                booking.getParcelId(),
                booking.getStatus(),
                slotResponse(slot),
                booking.getCreatedAt(),
                booking.getUpdatedAt());
    }
}
