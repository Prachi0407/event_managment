
package com.event_management.service;

import com.event_management.dto.EventRequest;
import com.event_management.dto.EventResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;

public interface EventService {

    EventResponse createEvent(EventRequest request, String organizerEmail);

    Page<EventResponse> getEvents(
            String keyword,
            Long categoryId,
            String venue,
            LocalDate eventDate,
            Pageable pageable
    );

    Page<EventResponse> getMyEvents(String organizerEmail, Pageable pageable);

    EventResponse getEventById(Long id);

    EventResponse updateEvent(Long id, EventRequest request, String userEmail);

    void deleteEvent(Long id, String userEmail);
}
