package com.event_management.repository;

import com.event_management.entity.EventCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CategoryRepository extends JpaRepository<EventCategory, Long> {

    boolean existsByNameIgnoreCase(String name);
}