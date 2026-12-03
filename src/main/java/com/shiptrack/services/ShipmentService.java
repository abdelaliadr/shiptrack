package com.shiptrack.services;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;


import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.shiptrack.dtos.AssignAgentRequest;
import com.shiptrack.dtos.CreateShipmentRequest;
import com.shiptrack.dtos.ShipmentDetailResponse;
import com.shiptrack.dtos.ShipmentResponse;
import com.shiptrack.dtos.TrackingEventResponse;
import com.shiptrack.dtos.UpdateStatusRequest;
import com.shiptrack.models.Role;
import com.shiptrack.models.Shipment;
import com.shiptrack.models.ShipmentStatus;
import com.shiptrack.models.TrackingEvent;
import com.shiptrack.models.User;
import com.shiptrack.repositories.ShipmentRepository;
import com.shiptrack.repositories.TrackingEventRepository;
import com.shiptrack.repositories.UserRepository;


import com.shiptrack.dtos.AdminShipmentResponse;
import com.shiptrack.dtos.AgentShipmentResponse;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import com.shiptrack.exceptions.ApiException;

@Service
@RequiredArgsConstructor
public class ShipmentService {
	
	private final ShipmentRepository shipmentRepository;
    private final TrackingEventRepository trackingEventRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;

    // ===== Create a shipment =====
    public ShipmentResponse createShipment(CreateShipmentRequest request, User owner) {

        Shipment shipment = Shipment.builder()
                .senderName(request.getSenderName())
                .senderPhone(request.getSenderPhone())
                .senderAddress(request.getSenderAddress())
                .senderCity(request.getSenderCity())
                .receiverName(request.getReceiverName())
                .receiverPhone(request.getReceiverPhone())
                .receiverAddress(request.getReceiverAddress())
                .receiverCity(request.getReceiverCity())
                .weightKg(request.getWeightKg())
                .description(request.getDescription())
                .status(ShipmentStatus.PENDING)
                .owner(owner)
                .build();

        Shipment savedShipment = shipmentRepository.save(shipment);

        // Create the first tracking event automatically
        TrackingEvent firstEvent = TrackingEvent.builder()
                .shipment(shipment)
                .status(ShipmentStatus.PENDING)
                .note("Shipment created")
                .createdBy(owner)
                .build();

        trackingEventRepository.save(firstEvent);

        return toShipmentResponse(savedShipment);
    }

    // ===== Get all shipments for the logged-in business user =====
    public List<ShipmentResponse> getMyShipments(User owner) {
        return shipmentRepository.findByOwnerId(owner.getId())
                .stream()
                .map(this::toShipmentResponse)
                .toList();
    }

    // ===== Public tracking by ID =====
    public ShipmentDetailResponse getShipmentById(Long id) {

        Shipment shipment = shipmentRepository.findById(id)
        		.orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Shipment not found"));

        List<TrackingEvent> events = trackingEventRepository.findByShipmentIdOrderByCreatedAtAsc(id);

        List<TrackingEventResponse> eventResponses = events.stream()
                .map(e -> new TrackingEventResponse(
                        e.getStatus(),
                        e.getNote(),
                        e.getLocation(),
                        e.getCreatedAt()
                ))
                .toList();

        return new ShipmentDetailResponse(
                shipment.getId(),
                shipment.getSenderName(),
                shipment.getSenderCity(),
                shipment.getReceiverName(),
                shipment.getReceiverCity(),
                shipment.getWeightKg(),
                shipment.getStatus(),
                shipment.getCreatedAt(),
                eventResponses
        );
    }
    
    
    public ShipmentResponse updateStatus(Long shipmentId, UpdateStatusRequest request, User updatedBy) {

        Shipment shipment = shipmentRepository.findById(shipmentId)
        		.orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Shipment not found"));
        
     // An AGENT may only update shipments assigned to them. ADMIN may update any.
        if (updatedBy.getRole() == Role.AGENT) {
            boolean isAssignedToThisAgent = shipment.getAgent() != null
                    && shipment.getAgent().getId().equals(updatedBy.getId());

            if (!isAssignedToThisAgent) {
                throw new ApiException(HttpStatus.FORBIDDEN, "This shipment is not assigned to you");
            }
        }

        shipment.setStatus(request.getStatus());

        if (request.getStatus() == ShipmentStatus.DELIVERED) {
            shipment.setDeliveredAt(LocalDateTime.now());
        }

        Shipment savedShipment = shipmentRepository.save(shipment);

        TrackingEvent event = TrackingEvent.builder()
                .shipment(savedShipment)
                .status(request.getStatus())
                .note(request.getNote())
                .location(request.getLocation())
                .createdBy(updatedBy)
                .build();

        TrackingEvent savedEvent = trackingEventRepository.save(event);

        // Load owner explicitly before passing to async email service
        User owner = userRepository.findById(shipment.getOwner().getId())
        		.orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Owner not found"));

        emailService.sendStatusUpdateEmail(owner, savedShipment, savedEvent);

        return toShipmentResponse(savedShipment);
    }
    
 // ===== Admin: assign agent to shipment =====
    public ShipmentResponse assignAgent(Long shipmentId, AssignAgentRequest request) {

        Shipment shipment = shipmentRepository.findById(shipmentId)
        		.orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Shipment not found"));

        User agent = userRepository.findById(request.getAgentId())
        		.orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Agent not found"));

        shipment.setAgent(agent);
        Shipment savedShipment = shipmentRepository.save(shipment);

        return toShipmentResponse(savedShipment);
    }

 // ===== Admin: get all shipments (with assigned agent) =====
    @Transactional(readOnly = true)
    public List<AdminShipmentResponse> getAllShipments() {
        return shipmentRepository.findAll()
                .stream()
                .map(this::toAdminShipmentResponse)
                .toList();
    }

 // ===== Agent: get assigned shipments =====
    public List<AgentShipmentResponse> getAssignedShipments(User agent) {
        return shipmentRepository.findByAgentId(agent.getId())
                .stream()
                .map(this::toAgentShipmentResponse)
                .toList();
    }

    // ===== Helper: Entity → simple response =====
    private ShipmentResponse toShipmentResponse(Shipment shipment) {
        return new ShipmentResponse(
                shipment.getId(),
                shipment.getSenderName(),
                shipment.getSenderCity(),
                shipment.getReceiverName(),
                shipment.getReceiverCity(),
                shipment.getWeightKg(),
                shipment.getStatus(),
                shipment.getCreatedAt()
        );
    }
    
 // ===== Helper: Entity -> agent response (includes delivery contact info) =====
    private AgentShipmentResponse toAgentShipmentResponse(Shipment shipment) {
        return new AgentShipmentResponse(
                shipment.getId(),
                shipment.getSenderName(),
                shipment.getSenderCity(),
                shipment.getReceiverName(),
                shipment.getReceiverCity(),
                shipment.getReceiverAddress(),
                shipment.getReceiverPhone(),
                shipment.getWeightKg(),
                shipment.getStatus(),
                shipment.getCreatedAt()
        );
    }
    
 // ===== Helper: Entity -> admin response (includes assigned agent) =====
    private AdminShipmentResponse toAdminShipmentResponse(Shipment shipment) {
        User agent = shipment.getAgent();

        return new AdminShipmentResponse(
                shipment.getId(),
                shipment.getSenderName(),
                shipment.getSenderCity(),
                shipment.getReceiverName(),
                shipment.getReceiverCity(),
                shipment.getWeightKg(),
                shipment.getStatus(),
                shipment.getCreatedAt(),
                agent != null ? agent.getId() : null,
                agent != null ? agent.getName() : null
        );
    }
	
}
