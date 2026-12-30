
package com.event_management.repository;

import com.event_management.entity.Booking;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findAllByUser_EmailOrderByBookingDateDesc(String email);

    List<Booking> findAllByOrderByBookingDateDesc();

    // Get bookings for events created by the logged-in organizer
    List<Booking> findAllByEvent_Organizer_EmailOrderByBookingDateDesc(
            String email
    );

    // Find booking by ID and user email with write lock
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT b
            FROM Booking b
            WHERE b.id = :bookingId
            AND b.user.email = :email
            """)
    Optional<Booking> findByIdAndUserEmailForUpdate(
            @Param("bookingId") Long bookingId,
            @Param("email") String email
    );

    // Find booking by QR token with write lock
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT b
            FROM Booking b
            WHERE b.ticketToken = :token
            """)
    Optional<Booking> findByTicketTokenForUpdate(
            @Param("token") String token
    );
}
