
package com.event_management.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class EventResponse {

    private Long id;
    private String title;
    private String description;
    private String venue;
    private LocalDateTime eventDate;
    private BigDecimal ticketPrice;
    private Integer capacity;
    private Integer availableTickets;
    private String imageUrl;
    private boolean active;
    private Long categoryId;
    private String categoryName;
    private String organizerName;

    public EventResponse() {
    }

    public EventResponse(
            Long id,
            String title,
            String description,
            String venue,
            LocalDateTime eventDate,
            BigDecimal ticketPrice,
            Integer capacity,
            Integer availableTickets,
            String imageUrl,
            boolean active,
            Long categoryId,
            String categoryName,
            String organizerName) {

        this.id = id;
        this.title = title;
        this.description = description;
        this.venue = venue;
        this.eventDate = eventDate;
        this.ticketPrice = ticketPrice;
        this.capacity = capacity;
        this.availableTickets = availableTickets;
        this.imageUrl = imageUrl;
        this.active = active;
        this.categoryId = categoryId;
        this.categoryName = categoryName;
        this.organizerName = organizerName;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getVenue() { return venue; }
    public LocalDateTime getEventDate() { return eventDate; }
    public BigDecimal getTicketPrice() { return ticketPrice; }
    public Integer getCapacity() { return capacity; }
    public Integer getAvailableTickets() { return availableTickets; }
    public String getImageUrl() { return imageUrl; }
    public boolean isActive() { return active; }
    public Long getCategoryId() { return categoryId; }
    public String getCategoryName() { return categoryName; }
    public String getOrganizerName() { return organizerName; }
}
