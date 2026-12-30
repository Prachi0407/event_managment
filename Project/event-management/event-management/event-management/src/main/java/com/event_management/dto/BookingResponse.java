package com.event_management.dto;

import com.event_management.entity.BookingStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class BookingResponse {

    private Long id;
    private Long eventId;
    private String eventTitle;
    private String venue;
    private LocalDateTime eventDate;
    private Integer quantity;
    private BigDecimal totalAmount;
    private LocalDateTime bookingDate;
    private BookingStatus status;

    public BookingResponse() {
    }

    public BookingResponse(
            Long id,
            Long eventId,
            String eventTitle,
            String venue,
            LocalDateTime eventDate,
            Integer quantity,
            BigDecimal totalAmount,
            LocalDateTime bookingDate,
            BookingStatus status
    ) {
        this.id = id;
        this.eventId = eventId;
        this.eventTitle = eventTitle;
        this.venue = venue;
        this.eventDate = eventDate;
        this.quantity = quantity;
        this.totalAmount = totalAmount;
        this.bookingDate = bookingDate;
        this.status = status;
    }

    public Long getId() {
        return id;
    }

    public Long getEventId() {
        return eventId;
    }

    public String getEventTitle() {
        return eventTitle;
    }

    public String getVenue() {
        return venue;
    }

    public LocalDateTime getEventDate() {
        return eventDate;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public LocalDateTime getBookingDate() {
        return bookingDate;
    }

    public BookingStatus getStatus() {
        return status;
    }
}