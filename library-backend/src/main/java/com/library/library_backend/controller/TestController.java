package com.library.library_backend.controller;

import com.library.library_backend.model.Book;
import com.library.library_backend.model.User;
import com.library.library_backend.repository.BookRepository;
import com.library.library_backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/test")
@CrossOrigin(origins = "http://localhost:3000")
public class TestController {

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/database-status")
    public Map<String, Object> getDatabaseStatus() {
        Map<String, Object> status = new HashMap<>();

        try {
            // Count records
            long userCount = userRepository.count();
            long bookCount = bookRepository.count();
            long availableBooks = bookRepository.findByAvailable(true).size();

            status.put("status", "SUCCESS");
            status.put("users_count", userCount);
            status.put("books_count", bookCount);
            status.put("available_books", availableBooks);
            status.put("tables", new String[]{"users", "books"});

        } catch (Exception e) {
            status.put("status", "ERROR");
            status.put("message", e.getMessage());
        }

        return status;
    }

    @GetMapping("/all-data")
    public Map<String, Object> getAllData() {
        Map<String, Object> data = new HashMap<>();

        data.put("users", userRepository.findAll());
        data.put("books", bookRepository.findAll());
        data.put("available_books", bookRepository.findByAvailable(true));

        return data;
    }
}