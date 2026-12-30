
package com.event_management.service.impl;

import com.event_management.entity.Booking;
import com.event_management.entity.BookingStatus;
import com.event_management.entity.Payment;
import com.event_management.entity.PaymentStatus;
import com.event_management.repository.BookingRepository;
import com.event_management.repository.PaymentRepository;
import com.event_management.service.BookingTicketService;
import com.event_management.service.QrCodeService;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.apache.pdfbox.pdmodel.graphics.image.PDImageXObject;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

@Service
public class BookingTicketServiceImpl implements BookingTicketService {

    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final QrCodeService qrCodeService;

    public BookingTicketServiceImpl(
            BookingRepository bookingRepository,
            PaymentRepository paymentRepository,
            QrCodeService qrCodeService) {

        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
        this.qrCodeService = qrCodeService;
    }

    @Override
    @Transactional
    public byte[] generateTicketPdf(Long bookingId, String email) {

        Booking booking = bookingRepository
                .findByIdAndUserEmailForUpdate(bookingId, email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Booking not found"
                ));

        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ticket is available only for confirmed bookings"
            );
        }

        Payment payment = paymentRepository
                .findByBooking_Id(bookingId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Please complete payment before downloading ticket"
                ));

        if (payment.getStatus() != PaymentStatus.SUCCESS) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Successful payment is required to download ticket"
            );
        }

        // Generate a token for older bookings if one does not exist.
        if (booking.getTicketToken() == null
                || booking.getTicketToken().isBlank()) {

            booking.setTicketToken(UUID.randomUUID().toString());
            bookingRepository.saveAndFlush(booking);
        }

        try (PDDocument document = new PDDocument();
             ByteArrayOutputStream outputStream = new ByteArrayOutputStream()) {

            PDPage page = new PDPage(PDRectangle.A4);
            document.addPage(page);

            PDType1Font boldFont = new PDType1Font(
                    Standard14Fonts.FontName.HELVETICA_BOLD
            );

            PDType1Font regularFont = new PDType1Font(
                    Standard14Fonts.FontName.HELVETICA
            );

            // Generate QR code using the unique booking token.
            byte[] qrBytes = qrCodeService.generateQrCode(
                    booking.getTicketToken()
            );

            PDImageXObject qrImage = PDImageXObject.createFromByteArray(
                    document,
                    qrBytes,
                    "booking-ticket-qr"
            );

            try (PDPageContentStream content = new PDPageContentStream(
                    document, page)) {

                float left = 70;
                float y = 760;

                content.beginText();
                content.setFont(boldFont, 24);
                content.newLineAtOffset(left, y);
                content.showText("EVENT BOOKING TICKET");
                content.endText();

                y -= 35;

                content.setLineWidth(1);
                content.moveTo(left, y);
                content.lineTo(525, y);
                content.stroke();

                y -= 45;

                addText(content, boldFont, 16, left, y,
                        "Booking Confirmation");

                y -= 45;

                addText(content, boldFont, 12, left, y,
                        "Booking ID:");

                addText(content, regularFont, 12, 220, y,
                        String.valueOf(booking.getId()));

                y -= 30;

                addText(content, boldFont, 12, left, y,
                        "Event Name:");

                addText(content, regularFont, 12, 220, y,
                        safeText(booking.getEvent().getTitle()));

                y -= 30;

                addText(content, boldFont, 12, left, y,
                        "Venue:");

                addText(content, regularFont, 12, 220, y,
                        safeText(booking.getEvent().getVenue()));

                y -= 30;

                addText(content, boldFont, 12, left, y,
                        "Event Date:");

                String eventDate = booking.getEvent()
                        .getEventDate()
                        .format(DateTimeFormatter.ofPattern(
                                "dd-MM-yyyy hh:mm a"
                        ));

                addText(content, regularFont, 12, 220, y,
                        eventDate);

                y -= 30;

                addText(content, boldFont, 12, left, y,
                        "Quantity:");

                addText(content, regularFont, 12, 220, y,
                        String.valueOf(booking.getQuantity()));

                y -= 30;

                addText(content, boldFont, 12, left, y,
                        "Total Amount:");

                addText(content, regularFont, 12, 220, y,
                        "INR " + booking.getTotalAmount().toPlainString());

                y -= 30;

                addText(content, boldFont, 12, left, y,
                        "Payment Status:");

                addText(content, regularFont, 12, 220, y,
                        payment.getStatus().name());

                y -= 30;

                addText(content, boldFont, 12, left, y,
                        "Transaction ID:");

                addText(content, regularFont, 12, 220, y,
                        safeText(payment.getTransactionId()));

                y -= 55;

                content.beginText();
                content.setFont(boldFont, 14);
                content.newLineAtOffset(left, y);
                content.showText("Thank you for booking with us!");
                content.endText();

                y -= 25;

                addText(content, regularFont, 10, left, y,
                        "Please carry this ticket during event entry.");

                // Add QR code to the bottom-right area of the PDF.
                content.drawImage(qrImage, 390, 145, 120, 120);

                addText(content, boldFont, 10, 390, 130,
                        "SCAN TO VERIFY TICKET");

            }

            document.save(outputStream);

            return outputStream.toByteArray();

        } catch (IOException exception) {

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to generate ticket PDF"
            );
        }
    }

    private void addText(
            PDPageContentStream content,
            PDType1Font font,
            float fontSize,
            float x,
            float y,
            String text) throws IOException {

        content.beginText();
        content.setFont(font, fontSize);
        content.newLineAtOffset(x, y);
        content.showText(safeText(text));
        content.endText();
    }

    private String safeText(String value) {

        if (value == null) {
            return "N/A";
        }

        return value
                .replaceAll("[^\\x20-\\x7E]", " ")
                .trim();
    }
}
