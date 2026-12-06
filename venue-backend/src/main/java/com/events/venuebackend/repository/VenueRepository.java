package com.events.venuebackend.repository;

import com.events.venuebackend.entity.Venue;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface VenueRepository extends JpaRepository<Venue, Long> {

    boolean existsByVenueCode(String venueCode);

    List<Venue> findByVenueNameContainingIgnoreCaseOrCityContainingIgnoreCase(String name, String city);
}