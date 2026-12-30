
package com.event_management.service.impl;

import com.event_management.entity.Booking;
import com.event_management.entity.BookingStatus;
import com.event_management.repository.BookingRepository;
import com.event_management.repository.PaymentRepository;
import com.event_management.service.TicketVerificationService;
import com.event_management.service.TicketVerificationService.TicketVerificationResult;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class TicketVerificationServiceImpl implements TicketVerificationService {

    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;

    public TicketVerificationServiceImpl(
            BookingRepository bookingRepository,
            PaymentRepository paymentRepository
    ) {
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
    }

    @Override
    @Transactional
    public TicketVerificationResult verifyTicket(
            String token,
            String email,
            boolean isAdmin
    ) {

        if (token == null || token.isBlank()) {
            return invalidResult("Invalid QR code.");
        }

        Booking booking = bookingRepository
                .findByTicketTokenForUpdate(token)
                .orElse(null);

        if (booking == null) {
            return invalidResult("Ticket not found. Invalid QR code.");
        }

        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            return invalidResult("Booking is not confirmed.");
        }

        boolean paymentSuccessful = paymentRepository
                .findByBooking_Id(booking.getId())
                .map(payment -> payment.getStatus() != null
                        && "SUCCESS".equals(payment.getStatus().name()))
                .orElse(false);

        if (!paymentSuccessful) {
            return invalidResult("Payment is not successful.");
        }

        boolean isOrganizer = booking.getEvent() != null
                && booking.getEvent().getOrganizer() != null
                && email != null
                && email.equalsIgnoreCase(
                        booking.getEvent().getOrganizer().getEmail()
                );

        if (!isAdmin && !isOrganizer) {
            return invalidResult(
                    "You are not authorized to verify this ticket."
            );
        }

        if (booking.isTicketUsed()) {
            return new TicketVerificationResult(
                    "Ticket already used.",
                    booking.getId(),
                    booking.getEvent().getTitle(),
                    booking.getUser().getName(),
                    booking.getQuantity(),
                    "ALREADY_USED",
                    booking.getTicketVerifiedAt(),
                    false
            );
        }

        LocalDateTime verifiedAt = LocalDateTime.now();

        booking.setTicketUsed(true);
        booking.setTicketVerifiedAt(verifiedAt);

        bookingRepository.save(booking);

        return new TicketVerificationResult(
                "Ticket verified successfully.",
                booking.getId(),
                booking.getEvent().getTitle(),
                booking.getUser().getName(),
                booking.getQuantity(),
                "VALID",
                verifiedAt,
                true
        );
    }

    private TicketVerificationResult invalidResult(String message) {
        return new TicketVerificationResult(
                message,
                null,
                null,
                null,
                null,
                "INVALID",
                null,
                false
        );
    }
}
