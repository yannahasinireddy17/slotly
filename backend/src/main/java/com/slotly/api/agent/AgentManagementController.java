package com.slotly.api.agent;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AgentManagementController {

    private final AgentManagementService agentManagementService;

    public AgentManagementController(AgentManagementService agentManagementService) {
        this.agentManagementService = agentManagementService;
    }

    @PostMapping("/agents")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void provisionAgent(@Valid @RequestBody AgentProvisionRequest request) {
        agentManagementService.provisionAgent(request);
    }

    @PostMapping("/assignments")
    @ResponseStatus(HttpStatus.CREATED)
    public AgentAssignmentResponse createAssignment(@Valid @RequestBody AssignmentCreateRequest request) {
        return agentManagementService.createAssignment(request);
    }
}
