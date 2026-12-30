package com.event_management.service;

import com.event_management.dto.PaymentRequest;
import com.event_management.dto.PaymentResponse;

import java.util.List;

public interface PaymentService {

    PaymentResponse processPayment(
            Long bookingId,
            PaymentRequest request,
            String email
    );

    List<PaymentResponse> getMyPayments(String email);
}