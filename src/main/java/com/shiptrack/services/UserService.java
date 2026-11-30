package com.shiptrack.services;

import java.util.List;

import org.springframework.stereotype.Service;

import com.shiptrack.dtos.AgentResponse;
import com.shiptrack.models.Role;
import com.shiptrack.repositories.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    public List<AgentResponse> getAgents() {
        return userRepository.findByRole(Role.AGENT)
                .stream()
                .map(u -> new AgentResponse(u.getId(), u.getName(), u.getEmail()))
                .toList();
    }
}