package com.safecarespace.connection;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

import java.time.Instant;
import java.util.UUID;

/** One row of the connections table: one patient and one doctor. */
@Entity
@Table(
        name = "connections",
        uniqueConstraints = {
                @UniqueConstraint(name = "uq_connection_patient_doctor",
                        columnNames = {"patient_id", "doctor_id"}),
                @UniqueConstraint(name = "uq_connection_doctor_slot",
                        columnNames = {"doctor_id", "appointment_at"})
        }
)
public class Connection {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "patient_id", nullable = false, updatable = false)
    private UUID patientId;

    @Column(name = "doctor_id", nullable = false, updatable = false)
    private UUID doctorId;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 16)
    private ConnectionStatus status;

    /** When the patient sent the latest request. */
    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "decided_at")
    private Instant decidedAt;

    @Column(name = "appointment_at")
    private Instant appointmentAt;

    @Column(name = "ended_by_id")
    private UUID endedById;

    @Column(name = "end_reason", length = 500)
    private String endReason;

    @Column(name = "ended_at")
    private Instant endedAt;

    protected Connection() {
    }

    public Connection(UUID patientId, UUID doctorId) {
        this.patientId = patientId;
        this.doctorId = doctorId;
        request();
    }

    /** Starts a request, or starts it again after a rejection or an ended connection. */
    public void request() {
        status = ConnectionStatus.PENDING;
        createdAt = Instant.now();
        decidedAt = null;
        appointmentAt = null;
        endedById = null;
        endReason = null;
        endedAt = null;
    }

    public void accept(Instant appointment) {
        status = ConnectionStatus.ACCEPTED;
        decidedAt = Instant.now();
        appointmentAt = appointment;
    }

    public void reject() {
        status = ConnectionStatus.REJECTED;
        decidedAt = Instant.now();
    }

    public void changeAppointment(Instant appointment) {
        appointmentAt = appointment;
    }

    /** Ending a connection also cancels its appointment. */
    public void end(UUID userId, String reason) {
        status = ConnectionStatus.ENDED;
        appointmentAt = null;
        endedById = userId;
        endReason = reason;
        endedAt = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public UUID getPatientId() {
        return patientId;
    }

    public UUID getDoctorId() {
        return doctorId;
    }

    public ConnectionStatus getStatus() {
        return status;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getDecidedAt() {
        return decidedAt;
    }

    public Instant getAppointmentAt() {
        return appointmentAt;
    }

    public UUID getEndedById() {
        return endedById;
    }

    public String getEndReason() {
        return endReason;
    }

    public Instant getEndedAt() {
        return endedAt;
    }
}
