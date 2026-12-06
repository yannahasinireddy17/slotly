package com.slotly.api.agent;

import java.util.List;
import java.util.UUID;

import com.slotly.api.common.ApiException;
import com.slotly.api.domain.AssignmentStatus;
import com.slotly.api.domain.BookingStatus;
import com.slotly.api.domain.DeliveryAgentEntity;
import com.slotly.api.domain.DeliveryAssignmentEntity;
import com.slotly.api.domain.DeliverySlotEntity;
import com.slotly.api.domain.NotificationEntity;
import com.slotly.api.domain.ParcelEntity;
import com.slotly.api.domain.ParcelStatus;
import com.slotly.api.domain.SlotBookingEntity;
import com.slotly.api.domain.TrackingEventEntity;
import com.slotly.api.repository.DeliveryAgentRepository;
import com.slotly.api.repository.DeliveryAssignmentRepository;
import com.slotly.api.repository.DeliverySlotRepository;
import com.slotly.api.repository.NotificationRepository;
import com.slotly.api.repository.ParcelRepository;
import com.slotly.api.repository.SlotBookingRepository;
import com.slotly.api.repository.TrackingEventRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AgentService {

    private final DeliveryAgentRepository agentRepository;
    private final DeliveryAssignmentRepository assignmentRepository;
    private final ParcelRepository parcelRepository;
    private final TrackingEventRepository trackingEventRepository;
    private final SlotBookingRepository bookingRepository;
    private final DeliverySlotRepository slotRepository;
    private final NotificationRepository notificationRepository;

    public AgentService(
            DeliveryAgentRepository agentRepository,
            DeliveryAssignmentRepository assignmentRepository,
            ParcelRepository parcelRepository,
            TrackingEventRepository trackingEventRepository,
            SlotBookingRepository bookingRepository,
            DeliverySlotRepository slotRepository,
            NotificationRepository notificationRepository) {
        this.agentRepository = agentRepository;
        this.assignmentRepository = assignmentRepository;
        this.parcelRepository = parcelRepository;
        this.trackingEventRepository = trackingEventRepository;
        this.bookingRepository = bookingRepository;
        this.slotRepository = slotRepository;
        this.notificationRepository = notificationRepository;
    }

    @Transactional(readOnly = true)
    public List<AgentAssignmentResponse> assignments(UUID agentUserId) {
        requireActiveAgent(agentUserId);
        return assignmentRepository.findAllByAgentUserIdOrderByCreatedAtDesc(agentUserId).stream()
                .map(this::response)
                .toList();
    }

    @Transactional
    public AgentAssignmentResponse accept(UUID agentUserId, UUID assignmentId) {
        DeliveryAssignmentEntity assignment = findAssignment(agentUserId, assignmentId);
        requireStatus(assignment, AssignmentStatus.ASSIGNED);
        assignment.changeStatus(AssignmentStatus.ACCEPTED);
        notifyCustomer(assignment, "DELIVERY_ACCEPTED", "Delivery accepted", "A delivery agent accepted your parcel.");
        return response(assignment);
    }

    @Transactional
    public AgentAssignmentResponse reject(UUID agentUserId, UUID assignmentId) {
        DeliveryAssignmentEntity assignment = findAssignment(agentUserId, assignmentId);
        requireStatus(assignment, AssignmentStatus.ASSIGNED);
        assignment.changeStatus(AssignmentStatus.REJECTED);
        notifyCustomer(assignment, "DELIVERY_REJECTED", "Delivery reassignment needed", "Your delivery agent could not accept this assignment.");
        return response(assignment);
    }

    @Transactional
    public AgentAssignmentResponse markDelivered(UUID agentUserId, UUID assignmentId) {
        DeliveryAssignmentEntity assignment = findAssignment(agentUserId, assignmentId);
        requireStatus(assignment, AssignmentStatus.ACCEPTED);
        ParcelEntity parcel = parcelRepository.findLockedById(assignment.getParcelId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Assigned parcel was not found."));
        if (parcel.getStatus() == ParcelStatus.DELIVERED || parcel.getStatus() == ParcelStatus.CANCELLED) {
            throw new ApiException(HttpStatus.CONFLICT, "This parcel cannot be marked as delivered.");
        }

        parcel.updateStatus(ParcelStatus.DELIVERED, parcel.getCurrentLocation());
        trackingEventRepository.save(new TrackingEventEntity(
                parcel.getId(),
                ParcelStatus.DELIVERED,
                "Delivered by the assigned delivery agent.",
                parcel.getCurrentLocation()));
        assignment.changeStatus(AssignmentStatus.COMPLETED);

        bookingRepository.findLockedByParcelIdAndStatus(parcel.getId(), BookingStatus.ACTIVE)
                .ifPresent(booking -> completeBooking(booking));
        notificationRepository.save(new NotificationEntity(
                parcel.getOwnerId(),
                "PARCEL_DELIVERED",
                "Parcel delivered",
                "Your parcel has been marked as delivered."));
        return response(assignment);
    }

    private void completeBooking(SlotBookingEntity booking) {
        DeliverySlotEntity slot = slotRepository.findLockedById(booking.getSlotId())
                .orElseThrow(() -> new IllegalStateException("Active booking delivery slot is missing."));
        slot.release();
        booking.changeStatus(BookingStatus.COMPLETED);
    }

    private DeliveryAssignmentEntity findAssignment(UUID agentUserId, UUID assignmentId) {
        requireActiveAgent(agentUserId);
        return assignmentRepository.findLockedByIdAndAgentUserId(assignmentId, agentUserId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Delivery assignment was not found."));
    }

    private void requireActiveAgent(UUID agentUserId) {
        DeliveryAgentEntity agent = agentRepository.findById(agentUserId)
                .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN, "Delivery agent access is not enabled."));
        if (!agent.isActive()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Delivery agent access is disabled.");
        }
    }

    private void requireStatus(DeliveryAssignmentEntity assignment, AssignmentStatus expected) {
        if (assignment.getStatus() != expected) {
            throw new ApiException(HttpStatus.CONFLICT, "This assignment cannot be changed from its current status.");
        }
    }

    private void notifyCustomer(
            DeliveryAssignmentEntity assignment,
            String kind,
            String title,
            String message) {
        ParcelEntity parcel = parcelRepository.findById(assignment.getParcelId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Assigned parcel was not found."));
        notificationRepository.save(new NotificationEntity(parcel.getOwnerId(), kind, title, message));
    }

    private AgentAssignmentResponse response(DeliveryAssignmentEntity assignment) {
        ParcelEntity parcel = parcelRepository.findById(assignment.getParcelId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Assigned parcel was not found."));
        return new AgentAssignmentResponse(
                assignment.getId(),
                parcel.getId(),
                parcel.getTrackingId(),
                parcel.getStatus(),
                assignment.getStatus(),
                assignment.getBookingId(),
                assignment.getCreatedAt());
    }
}
