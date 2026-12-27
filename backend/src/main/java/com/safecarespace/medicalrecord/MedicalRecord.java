package com.safecarespace.medicalrecord;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "medical_records")
public class MedicalRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "patient_id", nullable = false, updatable = false)
    private UUID patientId;

    /** The doctor who wrote the record. */
    @Column(name = "doctor_id", nullable = false, updatable = false)
    private UUID doctorId;

    @Column(name = "title", nullable = false, length = 160)
    private String title;

    @Column(name = "details", nullable = false, length = 10000)
    private String details;

    @Column(name = "restricted", nullable = false)
    private boolean restricted;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected MedicalRecord() {
    }

    public MedicalRecord(UUID patientId, UUID doctorId, String title, String details, boolean restricted) {
        this.patientId = patientId;
        this.doctorId = doctorId;
        this.createdAt = Instant.now();
        change(title, details, restricted);
    }

    public void change(String newTitle, String newDetails, boolean newRestricted) {
        title = newTitle;
        details = newDetails;
        restricted = newRestricted;
        updatedAt = Instant.now();
    }

    public void fileAdded() {
        updatedAt = Instant.now();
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

    public String getTitle() {
        return title;
    }

    public String getDetails() {
        return details;
    }

    public boolean isRestricted() {
        return restricted;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
