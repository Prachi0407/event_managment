package com.event_management.service.impl;

import com.event_management.dto.CategoryRequest;
import com.event_management.dto.CategoryResponse;
import com.event_management.entity.EventCategory;
import com.event_management.repository.CategoryRepository;
import com.event_management.service.CategoryService;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryServiceImpl(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @Override
    public CategoryResponse createCategory(CategoryRequest request) {

        String name = request.getName().trim();

        if (categoryRepository.existsByNameIgnoreCase(name)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Category already exists"
            );
        }

        EventCategory category = EventCategory.builder()
                .name(name)
                .description(request.getDescription())
                .build();

        EventCategory saved = categoryRepository.save(category);

        return convertToResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponse> getAllCategories() {

        return categoryRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public CategoryResponse getCategoryById(Long id) {

        EventCategory category = findCategory(id);

        return convertToResponse(category);
    }

    @Override
    public CategoryResponse updateCategory(Long id, CategoryRequest request) {

        EventCategory category = findCategory(id);

        String name = request.getName().trim();

        boolean duplicate = categoryRepository
                .existsByNameIgnoreCase(name);

        if (duplicate && !category.getName().equalsIgnoreCase(name)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Another category already uses this name"
            );
        }

        category.setName(name);
        category.setDescription(request.getDescription());

        EventCategory updated = categoryRepository.save(category);

        return convertToResponse(updated);
    }

    @Override
    public void deleteCategory(Long id) {

        EventCategory category = findCategory(id);

        categoryRepository.delete(category);
    }

    private EventCategory findCategory(Long id) {

        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Category not found with id: " + id
                ));
    }

    private CategoryResponse convertToResponse(EventCategory category) {

        return new CategoryResponse(
                category.getId(),
                category.getName(),
                category.getDescription()
        );
    }
}