package com.event_management.controller;

import com.event_management.dto.AdminAnalyticsResponse;
import com.event_management.dto.AdminDashboardResponse;
import com.event_management.dto.BookingResponse;
import com.event_management.dto.PaymentResponse;

import com.event_management.entity.Booking;
import com.event_management.entity.BookingStatus;
import com.event_management.entity.Payment;
import com.event_management.entity.PaymentStatus;

import com.event_management.repository.BookingRepository;
import com.event_management.repository.EventRepository;
import com.event_management.repository.PaymentRepository;
import com.event_management.repository.UserRepository;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;

import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@SecurityRequirement(name = "bearerAuth")
public class AdminController {

    private final UserRepository userRepository;
    private final EventRepository eventRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;

    public AdminController(
            UserRepository userRepository,
            EventRepository eventRepository,
            BookingRepository bookingRepository,
            PaymentRepository paymentRepository) {

        this.userRepository = userRepository;
        this.eventRepository = eventRepository;
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
    }

    // Dashboard Summary
    @GetMapping("/dashboard/summary")
    public ResponseEntity<AdminDashboardResponse> getDashboardSummary() {

        long totalUsers = userRepository.count();
        long totalEvents = eventRepository.count();
        long totalBookings = bookingRepository.count();

        BigDecimal totalRevenue = paymentRepository.findAll()
                .stream()
                .filter(payment ->
                        payment.getStatus() == PaymentStatus.SUCCESS)
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        AdminDashboardResponse response =
                new AdminDashboardResponse(
                        totalUsers,
                        totalEvents,
                        totalBookings,
                        totalRevenue
                );

        return ResponseEntity.ok(response);
    }

    // Get All Bookings
    @GetMapping("/bookings")
    @Transactional(readOnly = true)
    public ResponseEntity<List<BookingResponse>> getAllBookings() {

        List<BookingResponse> bookings = bookingRepository
                .findAllByOrderByBookingDateDesc()
                .stream()
                .map(this::convertToBookingResponse)
                .toList();

        return ResponseEntity.ok(bookings);
    }

    // Get All Payments
    @GetMapping("/payments")
    @Transactional(readOnly = true)
    public ResponseEntity<List<PaymentResponse>> getAllPayments() {

        List<PaymentResponse> payments = paymentRepository
                .findAllByOrderByPaymentDateDesc()
                .stream()
                .map(this::convertToPaymentResponse)
                .toList();

        return ResponseEntity.ok(payments);
    }

    // Admin Analytics
    @GetMapping("/analytics")
    @Transactional(readOnly = true)
    public ResponseEntity<AdminAnalyticsResponse> getAnalytics() {

        YearMonth currentMonth = YearMonth.now();
        YearMonth startMonth = currentMonth.minusMonths(5);

        DateTimeFormatter formatter =
                DateTimeFormatter.ofPattern("MMM yyyy");

        Map<YearMonth, BigDecimal> revenueMap =
                new LinkedHashMap<>();

        Map<YearMonth, Long> bookingMap =
                new LinkedHashMap<>();

        // Initialize last six months
        for (int i = 0; i < 6; i++) {

            YearMonth month = startMonth.plusMonths(i);

            revenueMap.put(month, BigDecimal.ZERO);
            bookingMap.put(month, 0L);
        }

        // Monthly booking statistics
        List<Booking> allBookings = bookingRepository.findAll();

        for (Booking booking : allBookings) {

            LocalDateTime bookingDate = booking.getBookingDate();

            if (bookingDate == null) {
                continue;
            }

            YearMonth month = YearMonth.from(bookingDate);

            if (bookingMap.containsKey(month)) {

                bookingMap.put(
                        month,
                        bookingMap.get(month) + 1
                );
            }
        }

        // Monthly successful payment revenue
        List<Payment> allPayments = paymentRepository.findAll();

        for (Payment payment : allPayments) {

            if (payment.getStatus() != PaymentStatus.SUCCESS) {
                continue;
            }

            LocalDateTime paymentDate = payment.getPaymentDate();

            if (paymentDate == null) {
                continue;
            }

            YearMonth month = YearMonth.from(paymentDate);

            if (revenueMap.containsKey(month)) {

                revenueMap.put(
                        month,
                        revenueMap.get(month).add(payment.getAmount())
                );
            }
        }

        // Prepare monthly revenue response
        List<AdminAnalyticsResponse.MonthlyRevenue> monthlyRevenue =
                new ArrayList<>();

        // Prepare monthly bookings response
        List<AdminAnalyticsResponse.MonthlyBookings> monthlyBookings =
                new ArrayList<>();

        for (YearMonth month : revenueMap.keySet()) {

            String monthName = month.format(formatter);

            monthlyRevenue.add(
                    new AdminAnalyticsResponse.MonthlyRevenue(
                            monthName,
                            revenueMap.get(month)
                    )
            );

            monthlyBookings.add(
                    new AdminAnalyticsResponse.MonthlyBookings(
                            monthName,
                            bookingMap.get(month)
                    )
            );
        }

        // Booking status counts
        Map<String, Long> bookingStatusMap =
                new LinkedHashMap<>();

        for (BookingStatus status : BookingStatus.values()) {
            bookingStatusMap.put(status.name(), 0L);
        }

        for (Booking booking : allBookings) {

            String status = booking.getStatus().name();

            bookingStatusMap.put(
                    status,
                    bookingStatusMap.getOrDefault(status, 0L) + 1
            );
        }

        List<AdminAnalyticsResponse.StatusCount> bookingStatus =
                new ArrayList<>();

        bookingStatusMap.forEach((status, count) ->
                bookingStatus.add(
                        new AdminAnalyticsResponse.StatusCount(
                                status,
                                count
                        )
                )
        );

        // Payment status counts
        Map<String, Long> paymentStatusMap =
                new LinkedHashMap<>();

        for (PaymentStatus status : PaymentStatus.values()) {
            paymentStatusMap.put(status.name(), 0L);
        }

        for (Payment payment : allPayments) {

            String status = payment.getStatus().name();

            paymentStatusMap.put(
                    status,
                    paymentStatusMap.getOrDefault(status, 0L) + 1
            );
        }

        List<AdminAnalyticsResponse.StatusCount> paymentStatus =
                new ArrayList<>();

        paymentStatusMap.forEach((status, count) ->
                paymentStatus.add(
                        new AdminAnalyticsResponse.StatusCount(
                                status,
                                count
                        )
                )
        );

        AdminAnalyticsResponse response =
                new AdminAnalyticsResponse(
                        monthlyRevenue,
                        monthlyBookings,
                        bookingStatus,
                        paymentStatus
                );

        return ResponseEntity.ok(response);
    }

    private BookingResponse convertToBookingResponse(Booking booking) {

        return new BookingResponse(
                booking.getId(),
                booking.getEvent().getId(),
                booking.getEvent().getTitle(),
                booking.getEvent().getVenue(),
                booking.getEvent().getEventDate(),
                booking.getQuantity(),
                booking.getTotalAmount(),
                booking.getBookingDate(),
                booking.getStatus()
        );
    }

    private PaymentResponse convertToPaymentResponse(Payment payment) {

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