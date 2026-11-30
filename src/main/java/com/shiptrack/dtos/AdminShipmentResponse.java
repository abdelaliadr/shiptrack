package com.shiptrack.dtos;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.shiptrack.models.ShipmentStatus;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class AdminShipmentResponse {

    private Long id;
    private String senderName;
    private String senderCity;
    private String receiverName;
    private String receiverCity;
    private BigDecimal weightKg;
    private ShipmentStatus status;
    private LocalDateTime createdAt;
    private Long agentId;      
    private String agentName;   
}