package com.events.venuebackend.repository;

import com.events.venuebackend.entity.Speaker;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SpeakerRepository extends JpaRepository<Speaker, Long> {

    boolean existsByEmail(String email);

    List<Speaker> findBySpeakerNameContainingIgnoreCaseOrExpertiseContainingIgnoreCase(String name, String expertise);
}