package com.safecarespace.connection;

import com.safecarespace.common.enums.UserRole;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.UUID;

/** Data coming in and going out. Names match the website's types. */
public final class ConnectionDtos {

    private ConnectionDtos() {
    }

    public record NewRequest(@NotNull(message = "Choose a doctor.") UUID doctorId) {
    }

    /** appointmentAt is Indian time, such as 2027-01-05T10:30. It is needed only when accepting. */
    public record Decision(
            @NotNull(message = "Choose accept or reject.") ConnectionStatus decision,
            LocalDateTime appointmentAt) {
    }

    public record AppointmentChange(
            @NotNull(message = "Choose the appointment date and time.") LocalDateTime appointmentAt) {
    }

    public record EndRequest(
            @NotBlank(message = "Give a reason for ending this connection.")
            @Size(max = 500, message = "The reason must not exceed 500 characters.") String reason) {
    }

    /** What a patient sees in the doctor search. No email or phone. */
    public record DoctorCard(
            UUID id,
            String fullName,
            String specialisation,
            String qualification,
            String organisation,
            ConnectionStatus connectionStatus) {
    }

    public record ConnectionView(
            UUID id,
            ConnectionStatus status,
            String patientName,
            String doctorName,
            String doctorSpecialisation,
            String doctorOrganisation,
            Instant requestedAt,
            Instant decidedAt,
            Instant appointmentAt,
            UserRole endedBy,
            String endReason,
            Instant endedAt) {
    }
}
