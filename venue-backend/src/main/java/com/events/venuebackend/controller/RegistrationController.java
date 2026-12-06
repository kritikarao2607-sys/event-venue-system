package com.events.venuebackend.controller;

import com.events.venuebackend.entity.Registration;
import com.events.venuebackend.service.RegistrationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/registrations")
@CrossOrigin(origins = "http://localhost:4200")
public class RegistrationController {

    private final RegistrationService service;

    public RegistrationController(RegistrationService service) {
        this.service = service;
    }

    @GetMapping
    public List<Registration> getAll(@RequestParam(required = false) Long eventId,
                                     @RequestParam(required = false) String search) {
        return service.getAll(eventId, search);
    }

    @GetMapping("/{id}")
    public Registration getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @GetMapping("/count")
    public Map<String, Long> count(@RequestParam Long eventId) {
        return Map.of("eventId", eventId, "activeRegistrations", service.activeCount(eventId));
    }

    @PostMapping
    public ResponseEntity<Registration> create(@Valid @RequestBody Registration r) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(r));
    }

    @PutMapping("/{id}")
    public Registration update(@PathVariable Long id, @Valid @RequestBody Registration r) {
        return service.update(id, r);
    }

    @PutMapping("/{id}/cancel")
    public Registration cancel(@PathVariable Long id) {
        return service.cancel(id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}