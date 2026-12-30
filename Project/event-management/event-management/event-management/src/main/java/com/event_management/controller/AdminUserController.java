package com.event_management.controller;

import com.event_management.dto.AdminUserResponse;
import com.event_management.dto.UpdateUserRoleRequest;
import com.event_management.dto.UpdateUserStatusRequest;
import com.event_management.entity.User;
import com.event_management.enums.Role;
import com.event_management.repository.UserRepository;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/admin/users")
@SecurityRequirement(name = "bearerAuth")
public class AdminUserController {

    private final UserRepository userRepository;

    public AdminUserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // Get all users and search users
    @GetMapping
    public ResponseEntity<List<AdminUserResponse>> getAllUsers(
            @RequestParam(required = false) String keyword
    ) {

        List<User> users;

        if (keyword == null || keyword.trim().isEmpty()) {
            users = userRepository.findAllByOrderByCreatedAtDesc();
        } else {
            String search = keyword.trim();

            users = userRepository
                    .findByNameContainingIgnoreCaseOrEmailContainingIgnoreCaseOrderByCreatedAtDesc(
                            search,
                            search
                    );
        }

        List<AdminUserResponse> response = users.stream()
                .map(this::convertToResponse)
                .toList();

        return ResponseEntity.ok(response);
    }

    // Get user by ID
    @GetMapping("/{id}")
    public ResponseEntity<?> getUserById(@PathVariable Long id) {

        Optional<User> optionalUser = userRepository.findById(id);

        if (optionalUser.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("User not found");
        }

        return ResponseEntity.ok(
                convertToResponse(optionalUser.get())
        );
    }

    // Update user role
    @PatchMapping("/{id}/role")
    public ResponseEntity<?> updateUserRole(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserRoleRequest request,
            Authentication authentication
    ) {

        Optional<User> optionalUser = userRepository.findById(id);

        if (optionalUser.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("User not found");
        }

        User user = optionalUser.get();

        // Prevent admin from changing their own role
        if (user.getEmail().equalsIgnoreCase(authentication.getName())) {
            return ResponseEntity.badRequest()
                    .body("You cannot change your own role");
        }

        Role newRole = request.getRole();

        // Protect the last active admin
        if (user.isActive()
                && user.getRole() == Role.ADMIN
                && newRole != Role.ADMIN
                && userRepository.countByRoleAndActiveTrue(Role.ADMIN) <= 1) {

            return ResponseEntity.badRequest()
                    .body("You cannot remove the last active admin");
        }

        user.setRole(newRole);

        User updatedUser = userRepository.save(user);

        return ResponseEntity.ok(convertToResponse(updatedUser));
    }

    // Activate or deactivate user
    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateUserStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserStatusRequest request,
            Authentication authentication
    ) {

        Optional<User> optionalUser = userRepository.findById(id);

        if (optionalUser.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("User not found");
        }

        User user = optionalUser.get();

        // Prevent admin from deactivating their own account
        if (user.getEmail().equalsIgnoreCase(authentication.getName())) {
            return ResponseEntity.badRequest()
                    .body("You cannot change your own account status");
        }

        boolean newStatus = request.getActive();

        // Protect the last active admin
        if (user.isActive()
                && !newStatus
                && user.getRole() == Role.ADMIN
                && userRepository.countByRoleAndActiveTrue(Role.ADMIN) <= 1) {

            return ResponseEntity.badRequest()
                    .body("You cannot deactivate the last active admin");
        }

        user.setActive(newStatus);

        User updatedUser = userRepository.save(user);

        return ResponseEntity.ok(convertToResponse(updatedUser));
    }

    // Delete user
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(
            @PathVariable Long id,
            Authentication authentication
    ) {

        Optional<User> optionalUser = userRepository.findById(id);

        if (optionalUser.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("User not found");
        }

        User user = optionalUser.get();

        // Prevent admin from deleting their own account
        if (user.getEmail().equalsIgnoreCase(authentication.getName())) {
            return ResponseEntity.badRequest()
                    .body("You cannot delete your own admin account");
        }

        // Protect the last active admin
        if (user.isActive()
                && user.getRole() == Role.ADMIN
                && userRepository.countByRoleAndActiveTrue(Role.ADMIN) <= 1) {

            return ResponseEntity.badRequest()
                    .body("You cannot delete the last active admin");
        }

        try {
            userRepository.delete(user);
            userRepository.flush();

            return ResponseEntity.ok("User deleted successfully");

        } catch (DataIntegrityViolationException exception) {

            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body("This user has existing bookings or related records. Deactivate the user instead.");
        }
    }

    // Convert entity to response DTO
    private AdminUserResponse convertToResponse(User user) {

        return new AdminUserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole().name(),
                user.isActive(),
                user.getCreatedAt()
        );
    }
}