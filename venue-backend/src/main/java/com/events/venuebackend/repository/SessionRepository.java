package com.events.venuebackend.repository;

import com.events.venuebackend.entity.Session;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;

public interface SessionRepository extends JpaRepository<Session, Long> {

    List<Session> findByEvent_EventIdOrderByStartDateTimeAsc(Long eventId);

    boolean existsByVenue_VenueId(Long venueId);

    boolean existsBySpeaker_SpeakerId(Long speakerId);

    boolean existsByEvent_EventId(Long eventId);

    @Query("SELECT COUNT(s) > 0 FROM Session s WHERE s.venue.venueId = :venueId " +
           "AND s.sessionId <> :excludeId " +
           "AND s.startDateTime < :end AND s.endDateTime > :start")
    boolean venueClash(@Param("venueId") Long venueId, @Param("start") LocalDateTime start,
                       @Param("end") LocalDateTime end, @Param("excludeId") Long excludeId);

    @Query("SELECT COUNT(s) > 0 FROM Session s WHERE s.speaker.speakerId = :speakerId " +
           "AND s.sessionId <> :excludeId " +
           "AND s.startDateTime < :end AND s.endDateTime > :start")
    boolean speakerClash(@Param("speakerId") Long speakerId, @Param("start") LocalDateTime start,
                         @Param("end") LocalDateTime end, @Param("excludeId") Long excludeId);
}