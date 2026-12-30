package com.event_management.dto;

import java.math.BigDecimal;
import java.util.List;

public class OrganizerAnalyticsResponse {

    private long totalEvents;
    private long totalBookings;
    private long totalTicketsSold;
    private BigDecimal totalRevenue;
    private List<EventPerformance> eventPerformance;

    public OrganizerAnalyticsResponse(
            long totalEvents,
            long totalBookings,
            long totalTicketsSold,
            BigDecimal totalRevenue,
            List<EventPerformance> eventPerformance) {

        this.totalEvents = totalEvents;
        this.totalBookings = totalBookings;
        this.totalTicketsSold = totalTicketsSold;
        this.totalRevenue = totalRevenue;
        this.eventPerformance = eventPerformance;
    }

    public long getTotalEvents() {
        return totalEvents;
    }

    public long getTotalBookings() {
        return totalBookings;
    }

    public long getTotalTicketsSold() {
        return totalTicketsSold;
    }

    public BigDecimal getTotalRevenue() {
        return totalRevenue;
    }

    public List<EventPerformance> getEventPerformance() {
        return eventPerformance;
    }

    public static class EventPerformance {

        private Long eventId;
        private String eventTitle;
        private long bookings;
        private long ticketsSold;
        private BigDecimal revenue;

        public EventPerformance(
                Long eventId,
                String eventTitle,
                long bookings,
                long ticketsSold,
                BigDecimal revenue) {

            this.eventId = eventId;
            this.eventTitle = eventTitle;
            this.bookings = bookings;
            this.ticketsSold = ticketsSold;
            this.revenue = revenue;
        }

        public Long getEventId() {
            return eventId;
        }

        public String getEventTitle() {
            return eventTitle;
        }

        public long getBookings() {
            return bookings;
        }

        public long getTicketsSold() {
            return ticketsSold;
        }

        public BigDecimal getRevenue() {
            return revenue;
        }
    }
}
