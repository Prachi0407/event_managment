
package com.event_management.service.impl;

import com.event_management.dto.PaymentRequest;
import com.event_management.dto.PaymentResponse;
import com.event_management.entity.Booking;
import com.event_management.entity.BookingStatus;
import com.event_management.entity.Payment;
import com.event_management.entity.PaymentStatus;
import com.event_management.repository.BookingRepository;
import com.event_management.repository.PaymentRepository;
import com.event_management.service.PaymentService;

import jakarta.transaction.Transactional;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;

    public PaymentServiceImpl(
            PaymentRepository paymentRepository,
            BookingRepository bookingRepository) {

        this.paymentRepository = paymentRepository;
        this.bookingRepository = bookingRepository;
    }

    @Override
    @Transactional
    public PaymentResponse processPayment(
            Long bookingId,
            PaymentRequest request,
            String email) {

        Booking booking = bookingRepository
                .findByIdAndUserEmailForUpdate(bookingId, email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Booking not found"
                ));

        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only confirmed bookings can be paid"
            );
        }

        Payment payment = paymentRepository
                .findByBooking_Id(bookingId)
                .orElse(null);

        if (payment != null && payment.getStatus() == PaymentStatus.SUCCESS) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Payment has already been completed"
            );
        }

        if (payment == null) {
            payment = new Payment();
            payment.setBooking(booking);
        }

        payment.setAmount(booking.getTotalAmount());
        payment.setPaymentMethod(request.getPaymentMethod());
        payment.setPaymentDate(LocalDateTime.now());

        if (request.isSimulateFailure()) {

            payment.setStatus(PaymentStatus.FAILED);
            payment.setTransactionId(
                    "FAIL-" + UUID.randomUUID()
                            .toString()
                            .replace("-", "")
                            .substring(0, 12)
                            .toUpperCase()
            );

        } else {

            payment.setStatus(PaymentStatus.SUCCESS);
            payment.setTransactionId(
                    "EVT-" + UUID.randomUUID()
                            .toString()
                            .replace("-", "")
                            .substring(0, 12)
                            .toUpperCase()
            );
        }

        Payment savedPayment = paymentRepository.save(payment);

        return convertToResponse(savedPayment);
    }

    @Override
    @Transactional
    public List<PaymentResponse> getMyPayments(String email) {

        return paymentRepository
                .findAllByBooking_User_EmailOrderByPaymentDateDesc(email)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    private PaymentResponse convertToResponse(Payment payment) {

        return new PaymentResponse(
                payment.getId(),
                payment.getBooking().getId(),
                payment.getBooking().getEvent().getTitle(),
                payment.getAmount(),
                payment.getPaymentMethod(),
                payment.getStatus(),
                payment.getTransactionId(),
                payment.getPaymentDate()
        );
    }
}
