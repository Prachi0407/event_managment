package com.event_management.config;

import com.event_management.entity.User;
import com.event_management.enums.Role;
import com.event_management.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
@RequiredArgsConstructor
public class DataInitializer {

    @Value("${app.admin.email:}")
    private String adminEmail;

    @Value("${app.admin.password:}")
    private String adminPassword;

    @Bean
    public CommandLineRunner initializeAdmin(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        return args -> {

            if (adminEmail.isBlank() || adminPassword.isBlank()) {
                return;
            }

            String email = adminEmail.trim().toLowerCase();

            if (!userRepository.existsByEmail(email)) {

                User admin = User.builder()
                        .name("System Admin")
                        .email(email)
                        .password(
                            passwordEncoder.encode(adminPassword)
                        )
                        .role(Role.ADMIN)
                        .active(true)
                        .build();

                userRepository.save(admin);

                System.out.println("Initial admin account created.");
            }
        };
    }
}
