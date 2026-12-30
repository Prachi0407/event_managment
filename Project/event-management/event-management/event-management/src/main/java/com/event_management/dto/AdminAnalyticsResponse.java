package com.event_management.dto;

import java.math.BigDecimal;
import java.util.List;

public class AdminAnalyticsResponse {

    private List<MonthlyRevenue> monthlyRevenue;
    private List<MonthlyBookings> monthlyBookings;
    private List<StatusCount> bookingStatus;
    private List<StatusCount> paymentStatus;

    public AdminAnalyticsResponse(
            List<MonthlyRevenue> monthlyRevenue,
            List<MonthlyBookings> monthlyBookings,
            List<StatusCount> bookingStatus,
            List<StatusCount> paymentStatus) {

        this.monthlyRevenue = monthlyRevenue;
        this.monthlyBookings = monthlyBookings;
        this.bookingStatus = bookingStatus;
        this.paymentStatus = paymentStatus;
    }

    public List<MonthlyRevenue> getMonthlyRevenue() {
        return monthlyRevenue;
    }

    public List<MonthlyBookings> getMonthlyBookings() {
        return monthlyBookings;
    }

    public List<StatusCount> getBookingStatus() {
        return bookingStatus;
    }

    public List<StatusCount> getPaymentStatus() {
        return paymentStatus;
    }

    public static class MonthlyRevenue {

        private String month;
        private BigDecimal revenue;

        public MonthlyRevenue(String month, BigDecimal revenue) {
            this.month = month;
            this.revenue = revenue;
        }

        public String getMonth() {
            return month;
        }

        public BigDecimal getRevenue() {
            return revenue;
        }
    }

    public static class MonthlyBookings {

        private String month;
        private long bookings;

        public MonthlyBookings(String month, long bookings) {
            this.month = month;
            this.bookings = bookings;
        }

        public String getMonth() {
            return month;
        }

        public long getBookings() {
            return bookings;
        }
    }

    public static class StatusCount {

        private String status;
        private long count;

        public StatusCount(String status, long count) {
            this.status = status;
            this.count = count;
        }

        public String getStatus() {
            return status;
        }

        public long getCount() {
            return count;
        }
    }
}