
package com.event_management.service.impl;

import com.event_management.dto.EventRequest;
import com.event_management.dto.EventResponse;
import com.event_management.entity.Event;
import com.event_management.entity.EventCategory;
import com.event_management.entity.User;
import com.event_management.enums.Role;
import com.event_management.repository.CategoryRepository;
import com.event_management.repository.EventRepository;
import com.event_management.repository.UserRepository;
import com.event_management.service.EventService;

import jakarta.persistence.criteria.Predicate;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@Transactional
public class EventServiceImpl implements EventService {

    private final EventRepository eventRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    public EventServiceImpl(
            EventRepository eventRepository,
            CategoryRepository categoryRepository,
            UserRepository userRepository) {

        this.eventRepository = eventRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
    }

    @Override
    public EventResponse createEvent(
            EventRequest request,
            String organizerEmail) {

        User organizer = findUser(organizerEmail);

        if (organizer.getRole() != Role.ADMIN
                && organizer.getRole() != Role.ORGANIZER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only Admin or Organizer can create events"
            );
        }

        EventCategory category = findCategory(request.getCategoryId());

        Event event = new Event();

        event.setTitle(request.getTitle().trim());
        event.setDescription(request.getDescription());
        event.setVenue(request.getVenue().trim());
        event.setEventDate(request.getEventDate());
        event.setTicketPrice(request.getTicketPrice());
        event.setCapacity(request.getCapacity());
        event.setAvailableTickets(request.getCapacity());
        event.setImageUrl(request.getImageUrl());
        event.setActive(request.getActive() == null || request.getActive());
        event.setCategory(category);
        event.setOrganizer(organizer);

        return toResponse(eventRepository.save(event));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<EventResponse> getEvents(
            String keyword,
            Long categoryId,
            String venue,
            LocalDate eventDate,
            Pageable pageable) {

        Page<Event> events = eventRepository.findAll((root, query, builder) -> {

            List<Predicate> predicates = new ArrayList<>();

            // Search by event title or venue
            if (keyword != null && !keyword.isBlank()) {
                String search = "%" + keyword.trim().toLowerCase() + "%";

                predicates.add(
                        builder.or(
                                builder.like(
                                        builder.lower(root.get("title")),
                                        search
                                ),
                                builder.like(
                                        builder.lower(root.get("venue")),
                                        search
                                )
                        )
                );
            }

            // Filter by category
            if (categoryId != null) {
                predicates.add(
                        builder.equal(
                                root.get("category").get("id"),
                                categoryId
                        )
                );
            }

            // Separate venue filter
            if (venue != null && !venue.isBlank()) {
                String venueSearch = "%"
                        + venue.trim().toLowerCase()
                        + "%";

                predicates.add(
                        builder.like(
                                builder.lower(root.get("venue")),
                                venueSearch
                        )
                );
            }

            // Filter events occurring on the selected date
            if (eventDate != null) {
                predicates.add(
                        builder.greaterThanOrEqualTo(
                                root.get("eventDate"),
                                eventDate.atStartOfDay()
                        )
                );

                predicates.add(
                        builder.lessThan(
                                root.get("eventDate"),
                                eventDate.plusDays(1).atStartOfDay()
                        )
                );
            }

            // Show only active events
            predicates.add(builder.isTrue(root.get("active")));

            return builder.and(predicates.toArray(new Predicate[0]));
        }, pageable);

        return events.map(this::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<EventResponse> getMyEvents(
            String organizerEmail,
            Pageable pageable) {

        User user = findUser(organizerEmail);

        if (user.getRole() != Role.ADMIN
                && user.getRole() != Role.ORGANIZER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only Admin or Organizer can view managed events"
            );
        }

        Page<Event> events = eventRepository.findAll(
                (root, query, builder) ->
                        builder.equal(
                                root.get("organizer").get("email"),
                                organizerEmail
                        ),
                pageable
        );

        return events.map(this::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public EventResponse getEventById(Long id) {
        return toResponse(findEvent(id));
    }

    @Override
    public EventResponse updateEvent(
            Long id,
            EventRequest request,
            String userEmail) {

        Event event = findEvent(id);

        checkEventOwnership(event, userEmail);

        EventCategory category = findCategory(request.getCategoryId());

        int alreadyBooked =
                event.getCapacity() - event.getAvailableTickets();

        if (request.getCapacity() < alreadyBooked) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Capacity cannot be less than already booked tickets: "
                            + alreadyBooked
            );
        }

        event.setTitle(request.getTitle().trim());
        event.setDescription(request.getDescription());
        event.setVenue(request.getVenue().trim());
        event.setEventDate(request.getEventDate());
        event.setTicketPrice(request.getTicketPrice());
        event.setCapacity(request.getCapacity());
        event.setAvailableTickets(request.getCapacity() - alreadyBooked);
        event.setImageUrl(request.getImageUrl());

        if (request.getActive() != null) {
            event.setActive(request.getActive());
        }

        event.setCategory(category);

        return toResponse(eventRepository.save(event));
    }

    @Override
    public void deleteEvent(Long id, String userEmail) {

        Event event = findEvent(id);

        checkEventOwnership(event, userEmail);

        eventRepository.delete(event);
    }

    private void checkEventOwnership(Event event, String userEmail) {

        User user = findUser(userEmail);

        if (user.getRole() == Role.ADMIN) {
            return;
        }

        if (user.getRole() != Role.ORGANIZER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only Admin or Organizer can manage events"
            );
        }

        if (event.getOrganizer() == null
                || !event.getOrganizer().getEmail().equals(userEmail)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not allowed to manage this event"
            );
        }
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));
    }

    private Event findEvent(Long id) {
        return eventRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Event not found with id: " + id
                ));
    }

    private EventCategory findCategory(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Category not found with id: " + id
                ));
    }

    private EventResponse toResponse(Event event) {
        return new EventResponse(
                event.getId(),
                event.getTitle(),
                event.getDescription(),
                event.getVenue(),
                event.getEventDate(),
                event.getTicketPrice(),
                event.getCapacity(),
                event.getAvailableTickets(),
                event.getImageUrl(),
                event.isActive(),
                event.getCategory().getId(),
                event.getCategory().getName(),
                event.getOrganizer().getName()
        );
    }
}
