package com.safecarespace.connection;

import com.safecarespace.common.enums.AccountStatus;
import com.safecarespace.common.enums.UserRole;
import com.safecarespace.common.exception.ApiException;
import com.safecarespace.connection.ConnectionDtos.ConnectionView;
import com.safecarespace.connection.ConnectionDtos.Decision;
import com.safecarespace.connection.ConnectionDtos.DoctorCard;
import com.safecarespace.user.entity.User;
import com.safecarespace.user.repository.UserRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

/**
 * Rules for patient-doctor connections.
 * Every method receives the signed-in user's id from the server, never from the website.
 */
@Service
public class ConnectionService {

    private static final ZoneId INDIA = ZoneId.of("Asia/Kolkata");

    private final ConnectionRepository connections;
    private final UserRepository users;

    public ConnectionService(ConnectionRepository connections, UserRepository users) {
        this.connections = connections;
        this.users = users;
    }

    /** Approved doctors only, found by name or specialisation. */
    @Transactional(readOnly = true)
    public List<DoctorCard> searchDoctors(UUID patientId, String query) {
        String text = query == null ? "" : query.trim().toLowerCase(Locale.ROOT);

        Map<UUID, ConnectionStatus> mine = new HashMap<>();
        connections.findByPatientIdOrderByCreatedAtDesc(patientId)
                .forEach(c -> mine.put(c.getDoctorId(), c.getStatus()));

        return users.findByRole(UserRole.DOCTOR).stream()
                .filter(d -> d.getAccountStatus() == AccountStatus.ACTIVE)
                .filter(d -> contains(d.getFullName(), text) || contains(d.getSpecialisation(), text))
                .sorted(Comparator.comparing(User::getFullName, String.CASE_INSENSITIVE_ORDER))
                .map(d -> new DoctorCard(d.getId(), d.getFullName(), d.getSpecialisation(),
                        d.getQualification(), d.getOrganisation(), mine.get(d.getId())))
                .toList();
    }

    @Transactional
    public ConnectionView sendRequest(UUID patientId, UUID doctorId) {
        users.findById(doctorId)
                .filter(u -> u.getRole() == UserRole.DOCTOR && u.getAccountStatus() == AccountStatus.ACTIVE)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "DOCTOR_NOT_FOUND",
                        "This doctor is not available."));

        Connection connection = connections.findPairForUpdate(patientId, doctorId).orElse(null);
        if (connection == null) {
            connection = new Connection(patientId, doctorId);
        } else if (connection.getStatus() == ConnectionStatus.PENDING) {
            throw conflict("REQUEST_ALREADY_SENT", "You have already sent a request to this doctor.");
        } else if (connection.getStatus() == ConnectionStatus.ACCEPTED) {
            throw conflict("ALREADY_CONNECTED", "You are already connected to this doctor.");
        } else {
            connection.request();
        }
        return save(connection, "REQUEST_ALREADY_SENT", "You have already sent a request to this doctor.");
    }

    /** The signed-in patient's or doctor's own connections, newest first. */
    @Transactional(readOnly = true)
    public List<ConnectionView> myConnections(UUID userId, UserRole role) {
        List<Connection> mine = role == UserRole.DOCTOR
                ? connections.findByDoctorIdOrderByCreatedAtDesc(userId)
                : connections.findByPatientIdOrderByCreatedAtDesc(userId);

        Map<UUID, User> people = new HashMap<>();
        users.findAllById(mine.stream()
                        .flatMap(c -> List.of(c.getPatientId(), c.getDoctorId()).stream())
                        .distinct()
                        .toList())
                .forEach(u -> people.put(u.getId(), u));

        return mine.stream()
                .map(c -> toView(c, people.get(c.getPatientId()), people.get(c.getDoctorId())))
                .toList();
    }

    @Transactional
    public ConnectionView decide(UUID connectionId, UUID doctorId, Decision input) {
        Connection connection = findForDoctor(connectionId, doctorId);
        if (connection.getStatus() != ConnectionStatus.PENDING) {
            throw conflict("REQUEST_ALREADY_DECIDED", "This request is no longer waiting for a decision.");
        }

        if (input.decision() == ConnectionStatus.ACCEPTED) {
            connection.accept(checkAppointment(connection, input.appointmentAt()));
        } else if (input.decision() == ConnectionStatus.REJECTED) {
            connection.reject();
        } else {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_DECISION", "Choose accept or reject.");
        }
        return saveAppointment(connection);
    }

    @Transactional
    public ConnectionView changeAppointment(UUID connectionId, UUID doctorId, LocalDateTime appointmentAt) {
        Connection connection = findForDoctor(connectionId, doctorId);
        requireAccepted(connection);
        connection.changeAppointment(checkAppointment(connection, appointmentAt));
        return saveAppointment(connection);
    }

    /** The patient or the doctor can end their own connection. */
    @Transactional
    public ConnectionView end(UUID connectionId, UUID userId, String reason) {
        Connection connection = connections.findForUpdate(connectionId)
                .filter(c -> c.getPatientId().equals(userId) || c.getDoctorId().equals(userId))
                .orElseThrow(this::notFound);
        requireAccepted(connection);
        connection.end(userId, reason.trim());
        return save(connection, "CONNECTION_CHANGED", "This connection has changed. Refresh and try again.");
    }

    private Connection findForDoctor(UUID connectionId, UUID doctorId) {
        return connections.findForUpdate(connectionId)
                .filter(c -> c.getDoctorId().equals(doctorId))
                .orElseThrow(this::notFound);
    }

    private void requireAccepted(Connection connection) {
        if (connection.getStatus() != ConnectionStatus.ACCEPTED) {
            throw conflict("NOT_CONNECTED", "This connection is not active.");
        }
    }

    /** Checks the Indian date and time the doctor chose, and returns it as a moment to save. */
    private Instant checkAppointment(Connection connection, LocalDateTime chosen) {
        if (chosen == null) {
            throw badAppointment("Choose the appointment date and time.");
        }
        Instant appointment = chosen.truncatedTo(ChronoUnit.MINUTES).atZone(INDIA).toInstant();
        if (!appointment.isAfter(Instant.now())) {
            throw badAppointment("The appointment must be in the future.");
        }
        if (connections.existsByDoctorIdAndAppointmentAtAndIdNot(
                connection.getDoctorId(), appointment, connection.getId())) {
            throw slotTaken();
        }
        return appointment;
    }

    private ConnectionView saveAppointment(Connection connection) {
        return save(connection, "APPOINTMENT_TAKEN", slotTaken().getMessage());
    }

    /** The database rules are the last check when two requests arrive at the same moment. */
    private ConnectionView save(Connection connection, String conflictCode, String conflictMessage) {
        Connection saved;
        try {
            saved = connections.saveAndFlush(connection);
        } catch (DataIntegrityViolationException ex) {
            throw conflict(conflictCode, conflictMessage);
        }
        return toView(saved,
                users.findById(saved.getPatientId()).orElse(null),
                users.findById(saved.getDoctorId()).orElse(null));
    }

    private ConnectionView toView(Connection c, User patient, User doctor) {
        UserRole endedBy = null;
        if (c.getEndedById() != null) {
            endedBy = c.getEndedById().equals(c.getDoctorId()) ? UserRole.DOCTOR : UserRole.PATIENT;
        }
        return new ConnectionView(
                c.getId(),
                c.getStatus(),
                patient == null ? "Unknown" : patient.getFullName(),
                doctor == null ? "Unknown" : doctor.getFullName(),
                doctor == null ? null : doctor.getSpecialisation(),
                doctor == null ? null : doctor.getOrganisation(),
                c.getCreatedAt(),
                c.getDecidedAt(),
                c.getAppointmentAt(),
                endedBy,
                c.getEndReason(),
                c.getEndedAt());
    }

    private static boolean contains(String value, String text) {
        return value != null && value.toLowerCase(Locale.ROOT).contains(text);
    }

    private ApiException notFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "CONNECTION_NOT_FOUND", "Connection was not found.");
    }

    private static ApiException conflict(String code, String message) {
        return new ApiException(HttpStatus.CONFLICT, code, message);
    }

    private static ApiException slotTaken() {
        return conflict("APPOINTMENT_TAKEN", "You already have an appointment at this date and time.");
    }

    private static ApiException badAppointment(String message) {
        return new ApiException(HttpStatus.BAD_REQUEST, "INVALID_APPOINTMENT", message,
                Map.of("appointmentAt", message));
    }
}
