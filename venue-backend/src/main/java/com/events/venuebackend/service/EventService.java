package com.events.venuebackend.service;

import com.events.venuebackend.entity.Session;
import com.events.venuebackend.entity.Event;
import com.events.venuebackend.repository.EventRepository;
import com.events.venuebackend.repository.RegistrationRepository;
import com.events.venuebackend.repository.SessionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDate;
import java.util.List;

@Service
public class EventService {

    private final EventRepository repo;
    private final SessionRepository sessionRepo;
    private final RegistrationRepository registrationRepo;

    public EventService(EventRepository repo, SessionRepository sessionRepo,
                        RegistrationRepository registrationRepo) {
        this.repo = repo;
        this.sessionRepo = sessionRepo;
        this.registrationRepo = registrationRepo;
    }

    public List<Event> getAll(String search) {
        if (search == null || search.isBlank()) return repo.findAll();
        return repo.findByEventNameContainingIgnoreCase(search);
    }

    public List<Event> getUpcoming() {
        return repo.findByStartDateGreaterThanEqualOrderByStartDateAsc(LocalDate.now());
    }

    public Event getById(Long id) {
        return repo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found: " + id));
    }

    public Event create(Event event) {
        if (repo.existsByEventCode(event.getEventCode())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Event code already exists");
        }
        checkDates(event);
        event.setEventId(null);
        return repo.save(event);
    }

    public Event update(Long id, Event data) {
        Event existing = getById(id);
        if (!existing.getEventCode().equals(data.getEventCode())
                && repo.existsByEventCode(data.getEventCode())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Event code already exists");
        }
        checkDates(data);
                for (Session s : sessionRepo.findByEvent_EventIdOrderByStartDateTimeAsc(id)) {
            if (s.getStartDateTime().toLocalDate().isBefore(data.getStartDate())
                    || s.getEndDateTime().toLocalDate().isAfter(data.getEndDate())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Session '" + s.getSessionTitle() + "' falls outside the new event dates");
            }
        }
        existing.setEventCode(data.getEventCode());
        existing.setEventName(data.getEventName());
        existing.setEventType(data.getEventType());
        existing.setStartDate(data.getStartDate());
        existing.setEndDate(data.getEndDate());
        existing.setDescription(data.getDescription());
        existing.setEventStatus(data.getEventStatus());
        existing.setMaxCapacity(data.getMaxCapacity());
        return repo.save(existing);        
    }

    public void delete(Long id) {
        Event e = getById(id);
        if (sessionRepo.existsByEvent_EventId(id) || registrationRepo.existsByEvent_EventId(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                "Event has sessions or registrations and cannot be deleted");
        }
        repo.delete(e);
    }

    private void checkDates(Event e) {
        if (e.getEndDate().isBefore(e.getStartDate())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "End date cannot be before start date");
        }
    }
}