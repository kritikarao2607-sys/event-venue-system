package com.events.venuebackend.repository;

import com.events.venuebackend.entity.Registration;
import com.events.venuebackend.entity.RegistrationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RegistrationRepository extends JpaRepository<Registration, Long> {

    long countByEvent_EventIdAndRegistrationStatus(Long eventId, RegistrationStatus status);

    long countByRegistrationStatus(RegistrationStatus status);

    boolean existsByEvent_EventIdAndAttendeeEmailIgnoreCase(Long eventId, String email);

    boolean existsByEvent_EventId(Long eventId);

    List<Registration> findByEvent_EventId(Long eventId);

    List<Registration> findByAttendeeNameContainingIgnoreCaseOrAttendeeEmailContainingIgnoreCase(String name, String email);
}