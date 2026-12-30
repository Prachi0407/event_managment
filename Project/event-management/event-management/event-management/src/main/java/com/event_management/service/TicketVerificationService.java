
package com.event_management.service;

import java.time.LocalDateTime;

public interface TicketVerificationService {

    TicketVerificationResult verifyTicket(
            String token,
            String email,
            boolean isAdmin
    );

    public static class TicketVerificationResult {

        private String message;
        private Long bookingId;
        private String eventTitle;
        private String attendeeName;
        private Integer quantity;
        private String status;
        private LocalDateTime verifiedAt;
        private boolean valid;

        public TicketVerificationResult() {
        }

        public TicketVerificationResult(
                String message,
                Long bookingId,
                String eventTitle,
                String attendeeName,
                Integer quantity,
                String status,
                LocalDateTime verifiedAt,
                boolean valid
        ) {
            this.message = message;
            this.bookingId = bookingId;
            this.eventTitle = eventTitle;
            this.attendeeName = attendeeName;
            this.quantity = quantity;
            this.status = status;
            this.verifiedAt = verifiedAt;
            this.valid = valid;
        }

        public String getMessage() {
            return message;
        }

        public Long getBookingId() {
            return bookingId;
        }

        public String getEventTitle() {
            return eventTitle;
        }

        public String getAttendeeName() {
            return attendeeName;
        }

        public Integer getQuantity() {
            return quantity;
        }

        public String getStatus() {
            return status;
        }

        public LocalDateTime getVerifiedAt() {
            return verifiedAt;
        }

        public boolean isValid() {
            return valid;
        }
    }
}
