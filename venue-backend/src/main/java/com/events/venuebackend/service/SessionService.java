package com.events.venuebackend.service;

import com.events.venuebackend.entity.*;
import com.events.venuebackend.repository.SessionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@Service
public class SessionService {

    private final SessionRepository repo;
    private final EventService eventService;
    private final VenueService venueService;
    private final SpeakerService speakerService;

    public SessionService(SessionRepository repo, EventService eventService,
                          VenueService venueService, SpeakerService speakerService) {
        this.repo = repo;
        this.eventService = eventService;
        this.venueService = venueService;
        this.speakerService = speakerService;
    }

    public List<Session> getAll(Long eventId) {
        if (eventId == null) return repo.findAll();
        return repo.findByEvent_EventIdOrderByStartDateTimeAsc(eventId);
    }

    public Session getById(Long id) {
        return repo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Session not found: " + id));
    }

    public Session create(Session s) {
        s.setSessionId(null);
        validate(s, -1L);
        return repo.save(s);
    }

    public Session update(Long id, Session data) {
        Session existing = getById(id);
        validate(data, id);
        existing.setEvent(data.getEvent());
        existing.setVenue(data.getVenue());
        existing.setSpeaker(data.getSpeaker());
        existing.setSessionTitle(data.getSessionTitle());
        existing.setStartDateTime(data.getStartDateTime());
        existing.setEndDateTime(data.getEndDateTime());
        existing.setSessionCapacity(data.getSessionCapacity());
        return repo.save(existing);
    }

    public void delete(Long id) {
        repo.delete(getById(id));
    }

    private void validate(Session s, Long excludeId) {
        // Load the real records from the IDs sent in the request
        Event event = eventService.getById(s.getEvent().getEventId());
        Venue venue = venueService.getById(s.getVenue().getVenueId());
        Speaker speaker = speakerService.getById(s.getSpeaker().getSpeakerId());
        s.setEvent(event);
        s.setVenue(venue);
        s.setSpeaker(speaker);

        if (!s.getEndDateTime().isAfter(s.getStartDateTime())) {
            throw bad("Session end time must be after start time");
        }
        if (s.getStartDateTime().toLocalDate().isBefore(event.getStartDate())
                || s.getEndDateTime().toLocalDate().isAfter(event.getEndDate())) {
            throw bad("Session must be within the event dates");
        }
        if (s.getSessionCapacity() > venue.getCapacity()) {
            throw bad("Session capacity cannot exceed venue capacity (" + venue.getCapacity() + ")");
        }
        if (repo.venueClash(venue.getVenueId(), s.getStartDateTime(), s.getEndDateTime(), excludeId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Venue is already booked at this time");
        }
        if (repo.speakerClash(speaker.getSpeakerId(), s.getStartDateTime(), s.getEndDateTime(), excludeId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Speaker is already busy at this time");
        }
    }

    private ResponseStatusException bad(String msg) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, msg);
    }
}