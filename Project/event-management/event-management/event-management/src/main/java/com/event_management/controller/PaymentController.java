package com.event_management.controller;

import com.event_management.dto.PaymentRequest;
import com.event_management.dto.PaymentResponse;
import com.event_management.service.PaymentService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping("/{bookingId}/process")
    @ResponseStatus(HttpStatus.CREATED)
    public PaymentResponse processPayment(
            @PathVariable Long bookingId,
            @Valid @RequestBody PaymentRequest request,
            Authentication authentication
    ) {
        return paymentService.processPayment(
                bookingId,
                request,
                authentication.getName()
        );
    }

    @GetMapping("/my")
    public List<PaymentResponse> getMyPayments(
            Authentication authentication
    ) {
        return paymentService.getMyPayments(
                authentication.getName()
        );
    }
}