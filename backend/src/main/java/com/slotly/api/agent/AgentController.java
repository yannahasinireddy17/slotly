package com.slotly.api.agent;

import java.util.List;
import java.util.UUID;

import com.slotly.api.auth.CurrentUser;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/agent/assignments")
public class AgentController {

    private final AgentService agentService;

    public AgentController(AgentService agentService) {
        this.agentService = agentService;
    }

    @GetMapping
    public List<AgentAssignmentResponse> assignments(Authentication authentication) {
        return agentService.assignments(CurrentUser.id(authentication));
    }

    @PatchMapping("/{id}/accept")
    public AgentAssignmentResponse accept(@PathVariable UUID id, Authentication authentication) {
        return agentService.accept(CurrentUser.id(authentication), id);
    }

    @PatchMapping("/{id}/reject")
    public AgentAssignmentResponse reject(@PathVariable UUID id, Authentication authentication) {
        return agentService.reject(CurrentUser.id(authentication), id);
    }

    @PatchMapping("/{id}/delivered")
    public AgentAssignmentResponse delivered(@PathVariable UUID id, Authentication authentication) {
        return agentService.markDelivered(CurrentUser.id(authentication), id);
    }
}
