package com.events.venuebackend.repository;

import com.events.venuebackend.entity.Event;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface EventRepository extends JpaRepository<Event, Long> {

    boolean existsByEventCode(String eventCode);

    List<Event> findByEventNameContainingIgnoreCase(String name);

    List<Event> findByStartDateGreaterThanEqualOrderByStartDateAsc(LocalDate date);
}