package com.example.controller;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.entity.Student;
import com.example.repository.StudentRepository;

@RestController
@RequestMapping("/students")
public class StudentController1 {

    @Autowired
    private StudentRepository repository;

    // CREATE STUDENT
    @PostMapping
    public ResponseEntity<Student> createStudent(
            @RequestBody Student student) {

        Student savedStudent = repository.save(student);

        return ResponseEntity.ok(savedStudent);
    }

    // READ ALL STUDENTS
    @GetMapping
    public List<Student> getAllStudents() {

        return repository.findAll();
    }

    // READ STUDENT BY ID
    @GetMapping("/{id}")
    public ResponseEntity<Student> getStudentById(
            @PathVariable int id) {

        Optional<Student> student = repository.findById(id);

        if (student.isPresent()) {
            return ResponseEntity.ok(student.get());
        }

        return ResponseEntity.notFound().build();
    }

    // UPDATE STUDENT
    @PutMapping("/{id}")
    public ResponseEntity<Student> updateStudent(
            @PathVariable int id,
            @RequestBody Student newStudent) {

        Optional<Student> existingStudent = repository.findById(id);

        if (existingStudent.isPresent()) {

            Student student = existingStudent.get();

            student.setName(newStudent.getName());
            student.setEmail(newStudent.getEmail());
            student.setMarks(newStudent.getMarks());

            Student updatedStudent = repository.save(student);

            return ResponseEntity.ok(updatedStudent);
        }

        return ResponseEntity.notFound().build();
    }

    // DELETE STUDENT
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteStudent(
            @PathVariable int id) {

        if (repository.existsById(id)) {

            repository.deleteById(id);

            return ResponseEntity.ok("Student deleted successfully");
        }

        return ResponseEntity.notFound().build();
    }
}