package com.events.venuebackend.service;

import com.events.venuebackend.entity.*;
import com.events.venuebackend.repository.RegistrationRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDate;
import java.util.List;

@Service
public class RegistrationService {

    private final RegistrationRepository repo;
    private final EventService eventService;

    public RegistrationService(RegistrationRepository repo, EventService eventService) {
        this.repo = repo;
        this.eventService = eventService;
    }

    public List<Registration> getAll(Long eventId, String search) {
        if (eventId != null) return repo.findByEvent_EventId(eventId);
        if (search != null && !search.isBlank())
            return repo.findByAttendeeNameContainingIgnoreCaseOrAttendeeEmailContainingIgnoreCase(search, search);
        return repo.findAll();
    }

    public Registration getById(Long id) {
        return repo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Registration not found: " + id));
    }

    public long activeCount(Long eventId) {
        return repo.countByEvent_EventIdAndRegistrationStatus(eventId, RegistrationStatus.CONFIRMED);
    }

    public Registration create(Registration r) {
        Event event = eventService.getById(r.getEvent().getEventId());
        r.setEvent(event);
        r.setRegistrationId(null);

        if (event.getEventStatus() == EventStatus.CANCELLED || event.getEventStatus() == EventStatus.COMPLETED) {
            throw bad("Registrations are closed for this event");
        }
        if (repo.existsByEvent_EventIdAndAttendeeEmailIgnoreCase(event.getEventId(), r.getAttendeeEmail())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This email is already registered for the event");
        }
        if (r.getRegistrationStatus() == null) r.setRegistrationStatus(RegistrationStatus.CONFIRMED);
        if (r.getRegistrationDate() == null) r.setRegistrationDate(LocalDate.now());

        if (r.getRegistrationStatus() == RegistrationStatus.CONFIRMED) checkCapacity(event);
        return repo.save(r);
    }

    public Registration update(Long id, Registration data) {
        Registration existing = getById(id);
        boolean reactivating = existing.getRegistrationStatus() == RegistrationStatus.CANCELLED
                && data.getRegistrationStatus() == RegistrationStatus.CONFIRMED;
        if (reactivating) checkCapacity(existing.getEvent());

        existing.setAttendeeName(data.getAttendeeName());
        existing.setAttendeeEmail(data.getAttendeeEmail());
        existing.setPhone(data.getPhone());
        if (data.getRegistrationStatus() != null) existing.setRegistrationStatus(data.getRegistrationStatus());
        return repo.save(existing);
    }

    public Registration cancel(Long id) {
        Registration existing = getById(id);
        existing.setRegistrationStatus(RegistrationStatus.CANCELLED);
        return repo.save(existing);
    }

    public void delete(Long id) {
        repo.delete(getById(id));
    }

    private void checkCapacity(Event event) {
        if (activeCount(event.getEventId()) >= event.getMaxCapacity()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                "Event is full (capacity " + event.getMaxCapacity() + ")");
        }
    }

    private ResponseStatusException bad(String msg) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, msg);
    }
}