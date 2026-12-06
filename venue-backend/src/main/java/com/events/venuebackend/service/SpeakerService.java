package com.events.venuebackend.service;

import com.events.venuebackend.entity.Speaker;
import com.events.venuebackend.repository.SessionRepository;
import com.events.venuebackend.repository.SpeakerRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@Service
public class SpeakerService {

    private final SpeakerRepository repo;
    private final SessionRepository sessionRepo;

    public SpeakerService(SpeakerRepository repo, SessionRepository sessionRepo) {
        this.repo = repo;
        this.sessionRepo = sessionRepo;
    }

    public List<Speaker> getAll(String search) {
        if (search == null || search.isBlank()) return repo.findAll();
        return repo.findBySpeakerNameContainingIgnoreCaseOrExpertiseContainingIgnoreCase(search, search);
    }

    public Speaker getById(Long id) {
        return repo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Speaker not found: " + id));
    }

    public Speaker create(Speaker s) {
        if (repo.existsByEmail(s.getEmail())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Speaker email already exists");
        }
        s.setSpeakerId(null);
        return repo.save(s);
    }

    public Speaker update(Long id, Speaker data) {
        Speaker existing = getById(id);
        if (!existing.getEmail().equalsIgnoreCase(data.getEmail())
                && repo.existsByEmail(data.getEmail())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Speaker email already exists");
        }
        existing.setSpeakerName(data.getSpeakerName());
        existing.setOrganisation(data.getOrganisation());
        existing.setEmail(data.getEmail());
        existing.setPhone(data.getPhone());
        existing.setExpertise(data.getExpertise());
        return repo.save(existing);
    }

    public void delete(Long id) {
        Speaker s = getById(id);
        if (sessionRepo.existsBySpeaker_SpeakerId(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Speaker has sessions and cannot be deleted");
        }
        repo.delete(s);
    }
}