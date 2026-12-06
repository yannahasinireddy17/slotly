package com.slotly.api.agent;

import java.util.UUID;

import com.slotly.api.common.ApiException;
import com.slotly.api.domain.BookingStatus;
import com.slotly.api.domain.DeliveryAgentEntity;
import com.slotly.api.domain.DeliveryAssignmentEntity;
import com.slotly.api.domain.ParcelEntity;
import com.slotly.api.domain.SlotBookingEntity;
import com.slotly.api.domain.UserEntity;
import com.slotly.api.domain.UserRole;
import com.slotly.api.repository.DeliveryAgentRepository;
import com.slotly.api.repository.DeliveryAssignmentRepository;
import com.slotly.api.repository.ParcelRepository;
import com.slotly.api.repository.SlotBookingRepository;
import com.slotly.api.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AgentManagementService {

    private final UserRepository userRepository;
    private final DeliveryAgentRepository agentRepository;
    private final ParcelRepository parcelRepository;
    private final SlotBookingRepository bookingRepository;
    private final DeliveryAssignmentRepository assignmentRepository;

    public AgentManagementService(
            UserRepository userRepository,
            DeliveryAgentRepository agentRepository,
            ParcelRepository parcelRepository,
            SlotBookingRepository bookingRepository,
            DeliveryAssignmentRepository assignmentRepository) {
        this.userRepository = userRepository;
        this.agentRepository = agentRepository;
        this.parcelRepository = parcelRepository;
        this.bookingRepository = bookingRepository;
        this.assignmentRepository = assignmentRepository;
    }

    @Transactional
    public void provisionAgent(AgentProvisionRequest request) {
        UserEntity user = userRepository.findLockedById(request.userId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User was not found."));
        if (user.getRole() == UserRole.ADMIN) {
            throw new ApiException(HttpStatus.CONFLICT, "Administrator accounts cannot be delivery agents.");
        }
        user.changeRole(UserRole.DELIVERY_AGENT);
        agentRepository.save(new DeliveryAgentEntity(user.getId(),
                request.vehicleDescription() == null ? null : request.vehicleDescription().trim()));
    }

    @Transactional
    public AgentAssignmentResponse createAssignment(AssignmentCreateRequest request) {
        DeliveryAgentEntity agent = agentRepository.findById(request.agentUserId())
                .filter(DeliveryAgentEntity::isActive)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Active delivery agent was not found."));
        ParcelEntity parcel = parcelRepository.findById(request.parcelId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Parcel was not found."));
        SlotBookingEntity booking = null;
        if (request.bookingId() != null) {
            booking = bookingRepository.findById(request.bookingId())
                    .filter(found -> found.getParcelId().equals(parcel.getId()))
                    .filter(found -> found.getStatus() == BookingStatus.ACTIVE)
                    .orElseThrow(() -> new ApiException(HttpStatus.CONFLICT, "Active booking does not match this parcel."));
        }
        DeliveryAssignmentEntity assignment = assignmentRepository.save(new DeliveryAssignmentEntity(
                parcel.getId(),
                agent.getUserId(),
                booking == null ? null : booking.getId()));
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
