
package com.event_management.dto;

import java.math.BigDecimal;

public class AdminDashboardResponse {

    private long totalUsers;
    private long totalEvents;
    private long totalBookings;
    private BigDecimal totalRevenue;

    public AdminDashboardResponse() {
    }

    public AdminDashboardResponse(
            long totalUsers,
            long totalEvents,
            long totalBookings,
            BigDecimal totalRevenue
    ) {
        this.totalUsers = totalUsers;
        this.totalEvents = totalEvents;
        this.totalBookings = totalBookings;
        this.totalRevenue = totalRevenue;
    }

    public long getTotalUsers() {
        return totalUsers;
    }

    public long getTotalEvents() {
        return totalEvents;
    }

    public long getTotalBookings() {
        return totalBookings;
    }

    public BigDecimal getTotalRevenue() {
        return totalRevenue;
    }
}
