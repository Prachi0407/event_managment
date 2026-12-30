package com.event_management.service.impl;

import com.event_management.dto.BookingRequest;
import com.event_management.dto.BookingResponse;
import com.event_management.entity.Booking;
import com.event_management.entity.BookingStatus;
import com.event_management.entity.Event;
import com.event_management.entity.User;
import com.event_management.repository.BookingRepository;
import com.event_management.repository.EventRepository;
import com.event_management.repository.UserRepository;
import com.event_management.service.BookingService;

import jakarta.transaction.Transactional;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class BookingServiceImpl implements BookingService {

    private final BookingRepository bookingRepository;
    private final EventRepository eventRepository;
    private final UserRepository userRepository;
    private final JdbcTemplate jdbcTemplate;

    public BookingServiceImpl(
            BookingRepository bookingRepository,
            EventRepository eventRepository,
            UserRepository userRepository,
            JdbcTemplate jdbcTemplate) {

        this.bookingRepository = bookingRepository;
        this.eventRepository = eventRepository;
        this.userRepository = userRepository;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    @Transactional
    public BookingResponse createBooking(BookingRequest request, String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        Event event = eventRepository.findByIdForUpdate(request.getEventId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Event not found"));

        if (!event.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This event is not available for booking");
        }

        if (event.getEventDate() == null ||
                !event.getEventDate().isAfter(LocalDateTime.now())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Past events cannot be booked");
        }

        int quantity = request.getQuantity();

        if (quantity <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ticket quantity must be greater than zero");
        }

        int availableTickets = event.getAvailableTickets() == null
                ? 0 : event.getAvailableTickets();

        if (quantity > availableTickets) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only " + availableTickets + " tickets are available");
        }

        BigDecimal ticketPrice = event.getTicketPrice();

        if (ticketPrice == null ||
                ticketPrice.compareTo(BigDecimal.ZERO) < 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid event ticket price");
        }

        BigDecimal totalAmount =
                ticketPrice.multiply(BigDecimal.valueOf(quantity));

        event.setAvailableTickets(availableTickets - quantity);

        Booking booking = new Booking();
        booking.setUser(user);
        booking.setEvent(event);
        booking.setQuantity(quantity);
        booking.setTotalAmount(totalAmount);
        booking.setBookingDate(LocalDateTime.now());
        booking.setStatus(BookingStatus.CONFIRMED);

        eventRepository.save(event);

        Booking savedBooking = bookingRepository.saveAndFlush(booking);

        // Existing diagnostic information
        Map<String, Object> dbInfo = jdbcTemplate.queryForMap(
                "SELECT DATABASE() AS db, " +
                "@@hostname AS host, @@port AS port");

        Integer bookingCount = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM bookings",
                Integer.class);

        System.out.println("==================================");
        System.out.println("RUNTIME DATABASE INFO: " + dbInfo);
        System.out.println("SAVED BOOKING ID: " + savedBooking.getId());
        System.out.println("BOOKING COUNT IN RUNTIME DB: " + bookingCount);
        System.out.println("==================================");

        return convertToResponse(savedBooking);
    }

    @Override
    @Transactional
    public List<BookingResponse> getMyBookings(String email) {

        return bookingRepository
                .findAllByUser_EmailOrderByBookingDateDesc(email)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @Override
    @Transactional
    public BookingResponse cancelBooking(Long bookingId, String email) {

        Booking booking = bookingRepository
                .findByIdAndUserEmailForUpdate(bookingId, email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Booking not found"));

        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This booking is already cancelled");
        }

        Event event = eventRepository.findByIdForUpdate(
                booking.getEvent().getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Event not found"));

        if (event.getEventDate() != null &&
                !event.getEventDate().isAfter(LocalDateTime.now())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Booking cannot be cancelled after the event has started");
        }

        int currentAvailable = event.getAvailableTickets() == null
                ? 0 : event.getAvailableTickets();

        int capacity = event.getCapacity() == null
                ? currentAvailable + booking.getQuantity()
                : event.getCapacity();

        int restoredTickets = currentAvailable + booking.getQuantity();

        event.setAvailableTickets(
                Math.min(capacity, restoredTickets));

        booking.setStatus(BookingStatus.CANCELLED);

        eventRepository.save(event);

        Booking updatedBooking = bookingRepository.save(booking);

        return convertToResponse(updatedBooking);
    }

    // Organizer: Get bookings for events owned by the logged-in organizer
    @Override
    @Transactional
    public List<BookingResponse> getOrganizerBookings(String email) {

        return bookingRepository
                .findAllByEvent_Organizer_EmailOrderByBookingDateDesc(email)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    private BookingResponse convertToResponse(Booking booking) {

        Event event = booking.getEvent();

        return new BookingResponse(
                booking.getId(),
                event.getId(),
                event.getTitle(),
                event.getVenue(),
                event.getEventDate(),
                booking.getQuantity(),
                booking.getTotalAmount(),
                booking.getBookingDate(),
                booking.getStatus()
        );
    }
}
