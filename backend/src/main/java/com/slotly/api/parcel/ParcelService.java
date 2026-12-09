package com.slotly.api.parcel;

import java.util.List;
import java.util.Locale;
import java.util.UUID;

import com.slotly.api.common.ApiException;
import com.slotly.api.domain.CourierPartnerEntity;
import com.slotly.api.domain.ParcelEntity;
import com.slotly.api.domain.ParcelStatus;
import com.slotly.api.domain.TrackingEventEntity;
import com.slotly.api.repository.CourierPartnerRepository;
import com.slotly.api.repository.ParcelRepository;
import com.slotly.api.repository.TrackingEventRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ParcelService {

    private final ParcelRepository parcelRepository;
    private final CourierPartnerRepository courierPartnerRepository;
    private final TrackingEventRepository trackingEventRepository;

    public ParcelService(
            ParcelRepository parcelRepository,
            CourierPartnerRepository courierPartnerRepository,
            TrackingEventRepository trackingEventRepository) {
        this.parcelRepository = parcelRepository;
        this.courierPartnerRepository = courierPartnerRepository;
        this.trackingEventRepository = trackingEventRepository;
    }

    @Transactional(readOnly = true)
    public List<ParcelResponse> list(UUID ownerId) {
        return parcelRepository.findAllByOwnerIdOrderByCreatedAtDesc(ownerId).stream()
                .map(this::response)
                .toList();
    }

    @Transactional(readOnly = true)
    public ParcelResponse get(UUID id, UUID ownerId) {
        ParcelEntity parcel = parcelRepository.findByIdAndOwnerId(id, ownerId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Parcel was not found."));
        return response(parcel);
    }

    @Transactional
    public ParcelResponse add(ParcelCreateRequest request, UUID ownerId) {
        String trackingId = request.trackingId().trim().toUpperCase(Locale.ROOT);
        if (parcelRepository.findByTrackingIdIgnoreCaseAndOwnerId(trackingId, ownerId).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "This tracking ID is already in your parcels.");
        }

        String courierName = request.courierName().trim();
        CourierPartnerEntity courier = courierPartnerRepository.findByNameIgnoreCase(courierName)
                .orElseGet(() -> courierPartnerRepository.save(new CourierPartnerEntity(courierName)));
        ParcelEntity parcel = parcelRepository.save(new ParcelEntity(
                ownerId,
                courier.getId(),
                trackingId,
                request.description() == null ? null : request.description().trim(),
                null,
                null));
        trackingEventRepository.save(new TrackingEventEntity(
                parcel.getId(),
                ParcelStatus.ORDER_CONFIRMED,
                "Parcel added manually. Live courier updates are not configured.",
                null));
        return response(parcel);
    }

    @Transactional
    public ParcelResponse update(UUID parcelId, ParcelUpdateRequest request, UUID ownerId) {
        ParcelEntity parcel = parcelRepository.findLockedByIdAndOwnerId(parcelId, ownerId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Parcel was not found."));
        if (request.description() != null) {
            parcel.updateDescription(request.description().trim());
        }
        if (request.courierName() != null && !request.courierName().trim().isEmpty()) {
            CourierPartnerEntity courier = courierPartnerRepository.findByNameIgnoreCase(request.courierName().trim())
                    .orElseGet(() -> courierPartnerRepository.save(
                            new CourierPartnerEntity(request.courierName().trim())));
            parcel.updateCourierPartner(courier.getId());
        }
        return response(parcel);
    }

    private ParcelResponse response(ParcelEntity parcel) {
        CourierPartnerEntity courier = courierPartnerRepository.findById(parcel.getCourierPartnerId())
                .orElseThrow(() -> new IllegalStateException("Parcel courier partner is missing."));
        List<ParcelResponse.TrackingEvent> timeline = trackingEventRepository
                .findAllByParcelIdOrderByOccurredAtDesc(parcel.getId()).stream()
                .map(this::trackingEvent)
                .toList();
        return new ParcelResponse(
                parcel.getId(),
                parcel.getTrackingId(),
                courier.getName(),
                parcel.getDescription(),
                parcel.getStatus(),
                parcel.getTrackingSource(),
                parcel.getPickupLocation(),
                parcel.getCurrentLocation(),
                parcel.getExpectedDelivery(),
                timeline);
    }

    private ParcelResponse.TrackingEvent trackingEvent(TrackingEventEntity event) {
        return new ParcelResponse.TrackingEvent(
                event.getStatus(),
                event.getDetail(),
                event.getLocation(),
                event.getOccurredAt());
    }
}
