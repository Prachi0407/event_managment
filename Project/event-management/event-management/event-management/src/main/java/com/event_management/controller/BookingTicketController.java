
package com.event_management.controller;

import com.event_management.service.BookingTicketService;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/tickets")
public class BookingTicketController {

    private final BookingTicketService bookingTicketService;

    public BookingTicketController(
            BookingTicketService bookingTicketService) {

        this.bookingTicketService = bookingTicketService;
    }

    @GetMapping("/booking/{bookingId}/download")
    public ResponseEntity<byte[]> downloadTicket(
            @PathVariable Long bookingId,
            Authentication authentication) {

        byte[] pdf = bookingTicketService.generateTicketPdf(
                bookingId,
                authentication.getName()
        );

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=Event-Ticket-" + bookingId + ".pdf"
                )
                .body(pdf);
    }
}
