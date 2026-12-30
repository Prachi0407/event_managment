package com.example.controller;

import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api")
public class StudentController {

    @GetMapping("/student")
    public Map<String, Object> getStudent() {

        Map<String, Object> student = new HashMap<>();

        student.put("id", 101);
        student.put("name", "Prachi");
        student.put("email", "prachi@gmail.com");
        student.put("course", "Java Full Stack");

        return student;
    }
}