
package com.event_management.controller;

import com.event_management.entity.Contact;
import com.event_management.repository.ContactRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/contacts")
public class AdminContactController {

    private final ContactRepository contactRepository;

    public AdminContactController(ContactRepository contactRepository) {
        this.contactRepository = contactRepository;
    }

    // Get all contact messages
    @GetMapping
    public List<Contact> getAllContactMessages() {
        return contactRepository.findAllByOrderByCreatedAtDesc();
    }

    // Get unread messages count
    @GetMapping("/unread-count")
    public Map<String, Long> getUnreadCount() {
        return Map.of("unreadCount", contactRepository.countByIsReadFalse());
    }

    // Get contact message by ID
    @GetMapping("/{id}")
    public Contact getContactMessageById(@PathVariable Long id) {
        return contactRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Contact message not found with ID: " + id));
    }

    // Mark message as read
    @PatchMapping("/{id}/read")
    public Contact markMessageAsRead(@PathVariable Long id) {
        Contact contact = contactRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Contact message not found with ID: " + id));

        contact.setRead(true);

        return contactRepository.save(contact);
    }

    // Delete contact message
    @DeleteMapping("/{id}")
    public String deleteContactMessage(@PathVariable Long id) {
        Contact contact = contactRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Contact message not found with ID: " + id));

        contactRepository.delete(contact);

        return "Contact message deleted successfully!";
    }
}
