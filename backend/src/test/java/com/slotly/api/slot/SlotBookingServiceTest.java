package com.slotly.api.slot;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import com.slotly.api.common.ApiException;
import com.slotly.api.config.DeliverySlotProperties;
import com.slotly.api.domain.BookingStatus;
import com.slotly.api.domain.DeliverySlotEntity;
import com.slotly.api.domain.ParcelEntity;
import com.slotly.api.domain.ParcelStatus;
import com.slotly.api.domain.SlotBookingEntity;
import com.slotly.api.repository.DeliverySlotRepository;
import com.slotly.api.repository.NotificationRepository;
import com.slotly.api.repository.ParcelRepository;
import com.slotly.api.repository.SlotBookingRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.InOrder;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class SlotBookingServiceTest {

    @Mock
    private DeliverySlotRepository slotRepository;

    @Mock
    private SlotBookingRepository bookingRepository;

    @Mock
    private ParcelRepository parcelRepository;

    @Mock
    private DeliverySlotProperties slotProperties;

    @Mock
    private NotificationRepository notificationRepository;

    @InjectMocks
    private SlotBookingService service;

    private UUID customerId;
    private UUID parcelId;

    @BeforeEach
    void setUp() {
        customerId = UUID.randomUUID();
        parcelId = UUID.randomUUID();
    }

    @Test
    void rejectsBookingWhenTargetSlotIsFull() {
        UUID slotId = UUID.randomUUID();
        ParcelEntity parcel = parcelInTransit();
        DeliverySlotEntity slot = slot(LocalDate.now().plusDays(1), 0);
        when(parcelRepository.findLockedByIdAndOwnerId(parcelId, customerId)).thenReturn(Optional.of(parcel));
        when(bookingRepository.findLockedByParcelIdAndStatus(parcelId, BookingStatus.ACTIVE))
                .thenReturn(Optional.empty());
        when(slotRepository.findLockedById(slotId)).thenReturn(Optional.of(slot));

        assertThrows(ApiException.class, () -> service.book(customerId, new BookingRequest(parcelId, slotId)));
        verify(slot, never()).reserve();
        verify(bookingRepository, never()).save(any(SlotBookingEntity.class));
    }

    @Test
    void rejectsSecondActiveBookingForTheSameParcelBeforeLockingNewSlot() {
        UUID slotId = UUID.randomUUID();
        ParcelEntity parcel = parcelInTransit();
        SlotBookingEntity activeBooking = org.mockito.Mockito.mock(SlotBookingEntity.class);
        when(parcelRepository.findLockedByIdAndOwnerId(parcelId, customerId)).thenReturn(Optional.of(parcel));
        when(bookingRepository.findLockedByParcelIdAndStatus(parcelId, BookingStatus.ACTIVE))
                .thenReturn(Optional.of(activeBooking));

        assertThrows(ApiException.class, () -> service.book(customerId, new BookingRequest(parcelId, slotId)));
        verify(slotRepository, never()).findLockedById(slotId);
    }

    @Test
    void cancellationReleasesCapacityEvenWhenTheSlotIsFull() {
        UUID bookingId = UUID.randomUUID();
        UUID slotId = UUID.randomUUID();
        SlotBookingEntity booking = org.mockito.Mockito.mock(SlotBookingEntity.class);
        DeliverySlotEntity fullSlot = slot(LocalDate.now().plusDays(1), 0);
        ParcelEntity parcel = org.mockito.Mockito.mock(ParcelEntity.class);
        when(booking.getStatus()).thenReturn(BookingStatus.ACTIVE);
        when(booking.getParcelId()).thenReturn(parcelId);
        when(booking.getSlotId()).thenReturn(slotId);
        when(bookingRepository.findByIdAndCustomerId(bookingId, customerId)).thenReturn(Optional.of(booking));
        when(bookingRepository.findLockedByIdAndCustomerId(bookingId, customerId))
                .thenReturn(Optional.of(booking));
        when(parcelRepository.findLockedByIdAndOwnerId(parcelId, customerId)).thenReturn(Optional.of(parcel));
        when(slotRepository.findLockedById(slotId)).thenReturn(Optional.of(fullSlot));

        service.cancel(customerId, bookingId);

        verify(fullSlot).release();
        verify(booking).changeStatus(BookingStatus.CANCELLED);
    }

    @Test
    void reschedulingReleasesOldSlotAndReservesNewSlotAtomically() {
        UUID bookingId = UUID.randomUUID();
        UUID oldSlotId = UUID.randomUUID();
        UUID newSlotId = UUID.randomUUID();
        SlotBookingEntity booking = org.mockito.Mockito.mock(SlotBookingEntity.class);
        DeliverySlotEntity oldSlot = slot(LocalDate.now().plusDays(1), 0);
        DeliverySlotEntity newSlot = slot(LocalDate.now().plusDays(1), 2);
        ParcelEntity parcel = org.mockito.Mockito.mock(ParcelEntity.class);
        when(booking.getStatus()).thenReturn(BookingStatus.ACTIVE);
        when(booking.getParcelId()).thenReturn(parcelId);
        when(booking.getSlotId()).thenReturn(oldSlotId);
        when(bookingRepository.findByIdAndCustomerId(bookingId, customerId)).thenReturn(Optional.of(booking));
        when(bookingRepository.findLockedByIdAndCustomerId(bookingId, customerId))
                .thenReturn(Optional.of(booking));
        when(parcelRepository.findLockedByIdAndOwnerId(parcelId, customerId)).thenReturn(Optional.of(parcel));
        when(oldSlot.getId()).thenReturn(oldSlotId);
        when(newSlot.getId()).thenReturn(newSlotId);
        when(slotRepository.findAllLockedByIds(anyCollection())).thenReturn(List.of(oldSlot, newSlot));
        when(bookingRepository.save(any(SlotBookingEntity.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        service.reschedule(customerId, bookingId, new RescheduleRequest(newSlotId));

        verify(oldSlot).release();
        verify(newSlot).reserve();
        verify(booking).changeStatus(BookingStatus.RESCHEDULED);
        InOrder bookingOrder = inOrder(bookingRepository);
        bookingOrder.verify(bookingRepository).saveAndFlush(booking);
        bookingOrder.verify(bookingRepository).save(any(SlotBookingEntity.class));
    }

    private ParcelEntity parcelInTransit() {
        ParcelEntity parcel = org.mockito.Mockito.mock(ParcelEntity.class);
        when(parcel.getId()).thenReturn(parcelId);
        when(parcel.getStatus()).thenReturn(ParcelStatus.IN_TRANSIT);
        return parcel;
    }

    private DeliverySlotEntity slot(LocalDate date, int availableCapacity) {
        DeliverySlotEntity slot = org.mockito.Mockito.mock(DeliverySlotEntity.class);
        lenient().when(slot.isActive()).thenReturn(true);
        lenient().when(slot.getDeliveryDate()).thenReturn(date);
        lenient().when(slot.getStartTime()).thenReturn(LocalTime.of(12, 0));
        lenient().when(slot.getAvailableCapacity()).thenReturn(availableCapacity);
        lenient().when(slot.getCapacity()).thenReturn(10);
        lenient().when(slot.getBookedCount()).thenReturn(10 - availableCapacity);
        lenient().when(slot.getEndTime()).thenReturn(LocalTime.of(15, 0));
        return slot;
    }
}
