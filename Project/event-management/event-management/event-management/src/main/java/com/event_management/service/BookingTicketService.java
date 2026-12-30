
package com.event_management.service;

public interface BookingTicketService {

    byte[] generateTicketPdf(Long bookingId, String email);

}
