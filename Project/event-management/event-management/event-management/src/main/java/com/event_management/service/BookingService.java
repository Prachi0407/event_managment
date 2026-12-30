package com.event_management.service;

import com.event_management.dto.BookingRequest;
import com.event_management.dto.BookingResponse;

import java.util.List;

public interface BookingService {

    BookingResponse createBooking(BookingRequest request, String email);

    List<BookingResponse> getMyBookings(String email);

    BookingResponse cancelBooking(Long bookingId, String email);

    List<BookingResponse> getOrganizerBookings(String email);
}
