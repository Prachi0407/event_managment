
package com.event_management.controller;

import com.event_management.entity.Contact;
import com.event_management.repository.ContactRepository;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/contact")
@CrossOrigin(origins = "http://localhost:5173")
public class ContactController {

    private final ContactRepository contactRepository;

    public ContactController(ContactRepository contactRepository) {
        this.contactRepository = contactRepository;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, String> submitContact(@RequestBody Contact contact) {

        contactRepository.save(contact);

        return Map.of(
            "message",
            "Your message has been submitted successfully!"
        );
    }
}
