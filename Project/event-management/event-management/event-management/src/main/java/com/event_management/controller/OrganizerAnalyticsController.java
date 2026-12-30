package com.event_management.controller;

import com.event_management.dto.OrganizerAnalyticsResponse;
import com.event_management.entity.Booking;
import com.event_management.entity.Payment;
import com.event_management.entity.PaymentStatus;
import com.event_management.repository.BookingRepository;
import com.event_management.repository.EventRepository;
import com.event_management.repository.PaymentRepository;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/organizer")
@SecurityRequirement(name = "bearerAuth")
public class OrganizerAnalyticsController {

    private final EventRepository eventRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;

    public OrganizerAnalyticsController(
            EventRepository eventRepository,
            BookingRepository bookingRepository,
            PaymentRepository paymentRepository) {

        this.eventRepository = eventRepository;
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
    }

    @GetMapping("/analytics")
    @Transactional(readOnly = true)
    public ResponseEntity<OrganizerAnalyticsResponse> getOrganizerAnalytics(
            Authentication authentication) {

        String email = authentication.getName();

        // Get organizer's events
        List<com.event_management.entity.Event> events =
                eventRepository.findAll(
                        (root, query, builder) ->
                                builder.equal(
                                        root.get("organizer").get("email"),
                                        email
                                )
                );

        // Get bookings for organizer's events
        List<Booking> bookings =
                bookingRepository
                        .findAllByEvent_Organizer_EmailOrderByBookingDateDesc(email);

        // Get successful payments for organizer's bookings
        Map<Long, Payment> successfulPayments =
                paymentRepository.findAll()
                        .stream()
                        .filter(payment ->
                                payment.getStatus() == PaymentStatus.SUCCESS)
                        .filter(payment ->
                                payment.getBooking() != null
                                && payment.getBooking().getEvent() != null
                                && payment.getBooking().getEvent()
                                        .getOrganizer().getEmail().equals(email))
                        .collect(Collectors.toMap(
                                payment -> payment.getBooking().getId(),
                                Function.identity(),
                                (first, second) -> first
                        ));

        long totalTicketsSold = bookings.stream()
                .filter(booking -> booking.getStatus()
                        != com.event_management.entity.BookingStatus.CANCELLED)
                .mapToLong(Booking::getQuantity)
                .sum();

        BigDecimal totalRevenue = successfulPayments.values()
                .stream()
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<OrganizerAnalyticsResponse.EventPerformance> performance =
                new ArrayList<>();

        for (com.event_management.entity.Event event : events) {

            List<Booking> eventBookings = bookings.stream()
                    .filter(booking ->
                            booking.getEvent().getId().equals(event.getId()))
                    .toList();

            long eventBookingCount = eventBookings.stream()
                    .filter(booking -> booking.getStatus()
                            != com.event_management.entity.BookingStatus.CANCELLED)
                    .count();

            long eventTicketsSold = eventBookings.stream()
                    .filter(booking -> booking.getStatus()
                            != com.event_management.entity.BookingStatus.CANCELLED)
                    .mapToLong(Booking::getQuantity)
                    .sum();

            BigDecimal eventRevenue = eventBookings.stream()
                    .map(booking -> successfulPayments.get(booking.getId()))
                    .filter(payment -> payment != null)
                    .map(Payment::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            performance.add(
                    new OrganizerAnalyticsResponse.EventPerformance(
                            event.getId(),
                            event.getTitle(),
                            eventBookingCount,
                            eventTicketsSold,
                            eventRevenue
                    )
            );
        }

        long totalBookings = bookings.stream()
                .filter(booking -> booking.getStatus()
                        != com.event_management.entity.BookingStatus.CANCELLED)
                .count();

        OrganizerAnalyticsResponse response =
                new OrganizerAnalyticsResponse(
                        events.size(),
                        totalBookings,
                        totalTicketsSold,
                        totalRevenue,
                        performance
                );

        return ResponseEntity.ok(response);
    }
}
