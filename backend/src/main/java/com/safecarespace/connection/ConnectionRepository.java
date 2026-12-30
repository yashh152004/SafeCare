package com.safecarespace.connection;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ConnectionRepository extends JpaRepository<Connection, UUID> {

    List<Connection> findByPatientIdOrderByCreatedAtDesc(UUID patientId);

    List<Connection> findByDoctorIdOrderByCreatedAtDesc(UUID doctorId);

    Optional<Connection> findByPatientIdAndDoctorIdAndStatus(UUID patientId, UUID doctorId, ConnectionStatus status);

    boolean existsByDoctorIdAndAppointmentAtAndIdNot(UUID doctorId, Instant appointmentAt, UUID id);

    /** Locks the row, so two people cannot change the same connection at the same moment. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from Connection c where c.id = :id")
    Optional<Connection> findForUpdate(@Param("id") UUID id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from Connection c where c.patientId = :patientId and c.doctorId = :doctorId")
    Optional<Connection> findPairForUpdate(@Param("patientId") UUID patientId, @Param("doctorId") UUID doctorId);
}
