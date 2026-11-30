package com.shiptrack.dtos;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class AgentResponse {

    private Long id;
    private String name;
    private String email;
}