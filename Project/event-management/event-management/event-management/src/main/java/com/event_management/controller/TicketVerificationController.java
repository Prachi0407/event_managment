
package com.event_management.controller;

import com.event_management.service.TicketVerificationService;
import com.event_management.service.TicketVerificationService.TicketVerificationResult;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tickets")
public class TicketVerificationController {

    private final TicketVerificationService ticketVerificationService;

    public TicketVerificationController(
            TicketVerificationService ticketVerificationService
    ) {
        this.ticketVerificationService = ticketVerificationService;
    }

    @PostMapping("/verify")
    public ResponseEntity<TicketVerificationResult> verifyTicket(
            @RequestBody TicketVerificationRequest request,
            Authentication authentication
    ) {

        boolean isAdmin = authentication.getAuthorities()
                .stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(role ->
                        role.equals("ROLE_ADMIN")
                        || role.equals("ADMIN")
                );

        TicketVerificationResult result =
                ticketVerificationService.verifyTicket(
                        request.getToken(),
                        authentication.getName(),
                        isAdmin
                );

        if (result.isValid()) {
            return ResponseEntity.ok(result);
        }

        if ("ALREADY_USED".equals(result.getStatus())) {
            return ResponseEntity.status(409).body(result);
        }

        if (result.getMessage().startsWith("You are not authorized")) {
            return ResponseEntity.status(403).body(result);
        }

        return ResponseEntity.badRequest().body(result);
    }

    public static class TicketVerificationRequest {

        private String token;

        public TicketVerificationRequest() {
        }

        public String getToken() {
            return token;
        }

        public void setToken(String token) {
            this.token = token;
        }
    }
}
