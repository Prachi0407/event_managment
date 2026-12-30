
package com.event_management.repository;

import com.event_management.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByBooking_Id(Long bookingId);

    List<Payment> findAllByBooking_User_EmailOrderByPaymentDateDesc(
            String email
    );

    List<Payment> findAllByOrderByPaymentDateDesc();
}
