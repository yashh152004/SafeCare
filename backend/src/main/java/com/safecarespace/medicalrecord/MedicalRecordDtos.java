package com.safecarespace.medicalrecord;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** Data coming in and going out. Names match the website's types. */
public final class MedicalRecordDtos {

    private MedicalRecordDtos() {
    }

    public record NewRecord(
            @NotNull(message = "Choose a patient.") UUID patientId,
            @NotBlank(message = "Enter a title.")
            @Size(max = 160, message = "The title must not exceed 160 characters.") String title,
            @NotBlank(message = "Enter the details.")
            @Size(max = 10000, message = "The details must not exceed 10,000 characters.") String details,
            boolean restricted) {
    }

    public record RecordChange(
            @NotBlank(message = "Enter a title.")
            @Size(max = 160, message = "The title must not exceed 160 characters.") String title,
            @NotBlank(message = "Enter the details.")
            @Size(max = 10000, message = "The details must not exceed 10,000 characters.") String details,
            boolean restricted) {
    }

    public record AccessReason(
            @NotBlank(message = "Give a reason for needing access.")
            @Size(max = 1000, message = "The reason must not exceed 1,000 characters.") String reason) {
    }

    public record PatientOption(UUID id, String fullName) {
    }

    public record FileView(UUID id, String fileName, int sizeBytes) {
    }

    /** OPEN: can be read now. PENDING: waiting for the admins. LOCKED: access must be requested. */
    public enum Access {
        OPEN, PENDING, LOCKED
    }

    /**
     * The title is empty while a restricted record is not open.
     * The details and files are sent only when one record is opened, not in lists.
     */
    public record RecordView(
            UUID id,
            String patientName,
            String doctorName,
            String title,
            String details,
            List<FileView> files,
            boolean restricted,
            Access access,
            Instant accessUntil,
            String rejectionReason,
            boolean canEdit,
            Instant createdAt,
            Instant updatedAt) {
    }
}
