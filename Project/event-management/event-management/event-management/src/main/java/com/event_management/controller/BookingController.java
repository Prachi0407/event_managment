package com.event_management.controller;

import com.event_management.dto.BookingRequest;
import com.event_management.dto.BookingResponse;
import com.event_management.service.BookingService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BookingResponse createBooking(
            @Valid @RequestBody BookingRequest request,
            Authentication authentication) {

        return bookingService.createBooking(
                request,
                authentication.getName()
        );
    }

    @GetMapping("/my")
    public List<BookingResponse> getMyBookings(
            Authentication authentication) {

        return bookingService.getMyBookings(
                authentication.getName()
        );
    }

    @GetMapping("/organizer")
    public List<BookingResponse> getOrganizerBookings(
            Authentication authentication) {

        return bookingService.getOrganizerBookings(
                authentication.getName()
        );
    }

    @PatchMapping("/{id}/cancel")
    public BookingResponse cancelBooking(
            @PathVariable Long id,
            Authentication authentication) {

        return bookingService.cancelBooking(
                id,
                authentication.getName()
        );
    }
}
