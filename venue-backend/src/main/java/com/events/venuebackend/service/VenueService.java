package com.events.venuebackend.service;

import com.events.venuebackend.entity.Venue;
import com.events.venuebackend.repository.SessionRepository;
import com.events.venuebackend.repository.VenueRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@Service
public class VenueService {

    private final VenueRepository repo;
    private final SessionRepository sessionRepo;

    public VenueService(VenueRepository repo, SessionRepository sessionRepo) {
        this.repo = repo;
        this.sessionRepo = sessionRepo;
    }

    public List<Venue> getAll(String search) {
        if (search == null || search.isBlank()) {
            return repo.findAll();
        }
        return repo.findByVenueNameContainingIgnoreCaseOrCityContainingIgnoreCase(search, search);
    }

    public Venue getById(Long id) {
        return repo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Venue not found: " + id));
    }

    public Venue create(Venue venue) {
        if (repo.existsByVenueCode(venue.getVenueCode())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Venue code already exists");
        }
        venue.setVenueId(null);
        return repo.save(venue);
    }

    public Venue update(Long id, Venue data) {
        Venue existing = getById(id);
        if (!existing.getVenueCode().equals(data.getVenueCode())
                && repo.existsByVenueCode(data.getVenueCode())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Venue code already exists");
        }
        existing.setVenueCode(data.getVenueCode());
        existing.setVenueName(data.getVenueName());
        existing.setAddress(data.getAddress());
        existing.setCity(data.getCity());
        existing.setCapacity(data.getCapacity());
        existing.setFacilities(data.getFacilities());
        return repo.save(existing);
    }

    public void delete(Long id) {
        Venue v = getById(id);
        if (sessionRepo.existsByVenue_VenueId(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Venue has sessions and cannot be deleted");
        }
        repo.delete(v);
    }
}