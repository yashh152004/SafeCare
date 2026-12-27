package com.safecarespace.medicalrecord;

import com.safecarespace.approval.entity.ApprovalRequest;
import com.safecarespace.approval.repository.ApprovalRequestRepository;
import com.safecarespace.audit.AuditService;
import com.safecarespace.common.enums.ApprovalStatus;
import com.safecarespace.common.enums.UserRole;
import com.safecarespace.common.exception.ApiException;
import com.safecarespace.connection.Connection;
import com.safecarespace.connection.ConnectionRepository;
import com.safecarespace.connection.ConnectionStatus;
import com.safecarespace.medicalrecord.MedicalRecordDtos.Access;
import com.safecarespace.medicalrecord.MedicalRecordDtos.FileView;
import com.safecarespace.medicalrecord.MedicalRecordDtos.NewRecord;
import com.safecarespace.medicalrecord.MedicalRecordDtos.PatientOption;
import com.safecarespace.medicalrecord.MedicalRecordDtos.RecordChange;
import com.safecarespace.medicalrecord.MedicalRecordDtos.RecordView;
import com.safecarespace.user.entity.User;
import com.safecarespace.user.repository.UserRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Rules for medical records.
 * A patient sees their own records. A doctor sees records only while connected to the patient.
 * A restricted record opens for its author, or for a doctor whose access was approved and has not expired.
 */
@Service
public class MedicalRecordService {

    static final int MAX_FILES = 5;
    private static final String TARGET = "MEDICAL_RECORD";

    private final MedicalRecordRepository records;
    private final MedicalRecordFileRepository files;
    private final ConnectionRepository connections;
    private final ApprovalRequestRepository requests;
    private final UserRepository users;
    private final AuditService audit;

    public MedicalRecordService(MedicalRecordRepository records, MedicalRecordFileRepository files,
                                ConnectionRepository connections, ApprovalRequestRepository requests,
                                UserRepository users, AuditService audit) {
        this.records = records;
        this.files = files;
        this.connections = connections;
        this.requests = requests;
        this.users = users;
        this.audit = audit;
    }

    /** The doctor's connected patients, for the "add record" dropdown. */
    @Transactional(readOnly = true)
    public List<PatientOption> connectedPatients(UUID doctorId) {
        List<UUID> ids = activeConnections(doctorId).keySet().stream().toList();
        return users.findAllById(ids).stream()
                .map(u -> new PatientOption(u.getId(), u.getFullName()))
                .sorted(Comparator.comparing(PatientOption::fullName, String.CASE_INSENSITIVE_ORDER))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<RecordView> list(UUID userId, UserRole role) {
        Map<UUID, Connection> connected = role == UserRole.DOCTOR ? activeConnections(userId) : Map.of();
        List<UUID> patientIds = role == UserRole.DOCTOR ? List.copyOf(connected.keySet()) : List.of(userId);
        if (patientIds.isEmpty()) {
            return List.of();
        }
        List<ApprovalRequest> mine = role == UserRole.DOCTOR ? accessRequests(userId) : List.of();
        Map<UUID, String> names = new HashMap<>();
        return records.findByPatientIdInOrderByCreatedAtDesc(patientIds).stream()
                .map(r -> toView(r, access(r, userId, role, connected.get(r.getPatientId()), mine),
                        userId, false, names))
                .toList();
    }

    @Transactional
    public RecordView open(UUID recordId, UUID userId, UserRole role) {
        MedicalRecord record = find(recordId);
        AccessState access = requireOpen(record, userId, role);
        audit.record(userId, "RECORD_VIEWED", TARGET, recordId);
        return toView(record, access, userId, true, new HashMap<>());
    }

    @Transactional
    public RecordView create(UUID doctorId, NewRecord input) {
        requireConnection(input.patientId(), doctorId, "PATIENT_NOT_CONNECTED",
                "You can add records only for your connected patients.");
        MedicalRecord record = records.save(new MedicalRecord(input.patientId(), doctorId,
                input.title().trim(), input.details().trim(), input.restricted()));
        audit.record(doctorId, "RECORD_ADDED", TARGET, record.getId());
        return toView(record, AccessState.OPEN, doctorId, true, new HashMap<>());
    }

    @Transactional
    public RecordView change(UUID recordId, UUID doctorId, RecordChange input) {
        MedicalRecord record = findOwn(recordId, doctorId);
        record.change(input.title().trim(), input.details().trim(), input.restricted());
        records.save(record);
        audit.record(doctorId, "RECORD_CHANGED", TARGET, recordId);
        return toView(record, AccessState.OPEN, doctorId, true, new HashMap<>());
    }

    @Transactional
    public FileView addFile(UUID recordId, UUID doctorId, String originalName, byte[] content) {
        MedicalRecord record = findOwn(recordId, doctorId);
        if (content.length > MedicalRecordFile.MAX_BYTES) {
            throw badFile("Each file must be 5 MB or smaller.");
        }
        String type = detectType(content);
        if (files.countByRecordId(recordId) >= MAX_FILES) {
            throw badFile("A record can have up to " + MAX_FILES + " files.");
        }
        MedicalRecordFile file = files.save(
                new MedicalRecordFile(recordId, safeName(originalName), type, content));
        record.fileAdded();
        records.save(record);
        audit.record(doctorId, "FILE_ADDED", TARGET, recordId);
        return new FileView(file.getId(), file.getFileName(), file.getSizeBytes());
    }

    @Transactional
    public MedicalRecordFile openFile(UUID recordId, UUID fileId, UUID userId, UserRole role) {
        requireOpen(find(recordId), userId, role);
        MedicalRecordFile file = files.findByIdAndRecordId(fileId, recordId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "FILE_NOT_FOUND",
                        "File was not found."));
        audit.record(userId, "FILE_VIEWED", TARGET, recordId);
        return file;
    }

    @Transactional
    public void requestAccess(UUID recordId, UUID doctorId, String reason) {
        MedicalRecord record = find(recordId);
        AccessState access = access(record, doctorId, UserRole.DOCTOR,
                requireConnection(record, doctorId), accessRequests(doctorId));
        if (access.access() == Access.OPEN) {
            throw conflict("ACCESS_NOT_NEEDED", "You can already open this record.");
        }
        if (access.access() == Access.PENDING) {
            throw conflict("ACCESS_ALREADY_REQUESTED", "Your request is already waiting for the admins.");
        }

        ApprovalRequest request = new ApprovalRequest();
        request.setRequestType(ApprovalRequest.RESTRICTED_ACCESS);
        request.setTargetUserId(doctorId);
        request.setMedicalRecordId(recordId);
        request.setAccessReason(reason.trim());
        try {
            requests.saveAndFlush(request);
        } catch (DataIntegrityViolationException ex) {
            throw conflict("ACCESS_ALREADY_REQUESTED", "Your request is already waiting for the admins.");
        }
        audit.record(doctorId, "ACCESS_REQUESTED", TARGET, recordId);
    }

    // ---- Access rules ----

    private record AccessState(Access access, Instant until, String rejectionReason, boolean expired) {
        static final AccessState OPEN = new AccessState(Access.OPEN, null, null, false);
    }

    /** The one place that decides whether a person can read a record. */
    private AccessState access(MedicalRecord record, UUID userId, UserRole role,
                               Connection connection, List<ApprovalRequest> doctorRequests) {
        if (role == UserRole.PATIENT || !record.isRestricted() || record.getDoctorId().equals(userId)) {
            return AccessState.OPEN;
        }
        // Requests made before this connection started do not count, so ending a connection ends access
        List<ApprovalRequest> forRecord = doctorRequests.stream()
                .filter(r -> record.getId().equals(r.getMedicalRecordId()))
                .filter(r -> !r.getCreatedAt().isBefore(connection.getDecidedAt()))
                .toList();
        Instant now = Instant.now();
        for (ApprovalRequest request : forRecord) {
            if (request.getStatus() == ApprovalStatus.APPROVED && request.getExpiresAt() != null
                    && request.getExpiresAt().isAfter(now)) {
                return new AccessState(Access.OPEN, request.getExpiresAt(), null, false);
            }
        }
        if (forRecord.isEmpty()) {
            return new AccessState(Access.LOCKED, null, null, false);
        }
        ApprovalRequest latest = forRecord.get(0);
        return switch (latest.getStatus()) {
            case PENDING -> new AccessState(Access.PENDING, null, null, false);
            case REJECTED -> new AccessState(Access.LOCKED, null, latest.getRejectionReason(), false);
            case APPROVED -> new AccessState(Access.LOCKED, null, null, true);
        };
    }

    private AccessState requireOpen(MedicalRecord record, UUID userId, UserRole role) {
        if (role == UserRole.PATIENT) {
            if (!record.getPatientId().equals(userId)) {
                throw notFound();
            }
            return AccessState.OPEN;
        }
        AccessState access = access(record, userId, role, requireConnection(record, userId),
                accessRequests(userId));
        if (access.access() != Access.OPEN) {
            audit.recordRefused(userId, access.expired() ? "ACCESS_EXPIRED" : "ACCESS_REFUSED",
                    TARGET, record.getId());
            throw new ApiException(HttpStatus.FORBIDDEN, "RESTRICTED_RECORD", access.expired()
                    ? "Your access to this record has expired. Request access again."
                    : "This record is restricted. Request access to open it.");
        }
        return access;
    }

    private MedicalRecord find(UUID recordId) {
        return records.findById(recordId).orElseThrow(this::notFound);
    }

    /** Only the doctor who wrote a record can change it, and only while connected to the patient. */
    private MedicalRecord findOwn(UUID recordId, UUID doctorId) {
        MedicalRecord record = find(recordId);
        requireConnection(record, doctorId);
        if (!record.getDoctorId().equals(doctorId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "NOT_RECORD_AUTHOR",
                    "Only the doctor who wrote this record can change it.");
        }
        return record;
    }

    private Connection requireConnection(MedicalRecord record, UUID doctorId) {
        return requireConnection(record.getPatientId(), doctorId, "RECORD_NOT_FOUND",
                "Medical record was not found.");
    }

    private Connection requireConnection(UUID patientId, UUID doctorId, String code, String message) {
        return connections.findByPatientIdAndDoctorIdAndStatus(patientId, doctorId, ConnectionStatus.ACCEPTED)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, code, message));
    }

    private Map<UUID, Connection> activeConnections(UUID doctorId) {
        Map<UUID, Connection> byPatient = new HashMap<>();
        connections.findByDoctorIdOrderByCreatedAtDesc(doctorId).stream()
                .filter(c -> c.getStatus() == ConnectionStatus.ACCEPTED)
                .forEach(c -> byPatient.put(c.getPatientId(), c));
        return byPatient;
    }

    private List<ApprovalRequest> accessRequests(UUID doctorId) {
        return requests.findByTargetUserIdAndRequestTypeOrderByCreatedAtDesc(
                doctorId, ApprovalRequest.RESTRICTED_ACCESS);
    }

    // ---- Files ----

    /** Looks at the content itself, because a file's name and type can be faked. */
    private static String detectType(byte[] content) {
        if (startsWith(content, 0x25, 0x50, 0x44, 0x46, 0x2D)) {
            return "application/pdf";
        }
        if (startsWith(content, 0xFF, 0xD8, 0xFF)) {
            return "image/jpeg";
        }
        if (startsWith(content, 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A)) {
            return "image/png";
        }
        throw badFile("Only PDF, JPG and PNG files can be added.");
    }

    private static boolean startsWith(byte[] content, int... signature) {
        if (content.length < signature.length) {
            return false;
        }
        for (int i = 0; i < signature.length; i++) {
            if ((content[i] & 0xFF) != signature[i]) {
                return false;
            }
        }
        return true;
    }

    private static String safeName(String name) {
        String clean = name == null ? "" : name.replaceAll(".*[/\\\\]", "")
                .replaceAll("[\\p{Cntrl}\"<>:|?*]", "").trim();
        if (clean.isEmpty()) {
            return "file";
        }
        return clean.length() <= 200 ? clean : clean.substring(clean.length() - 200);
    }

    // ---- Views and errors ----

    private RecordView toView(MedicalRecord r, AccessState access, UUID userId, boolean full,
                              Map<UUID, String> names) {
        boolean open = access.access() == Access.OPEN;
        List<FileView> fileViews = full && open
                ? files.findByRecordIdOrderByCreatedAtAsc(r.getId()).stream()
                        .map(f -> new FileView(f.getId(), f.getFileName(), f.getSizeBytes()))
                        .toList()
                : List.of();
        return new RecordView(
                r.getId(),
                name(r.getPatientId(), names),
                name(r.getDoctorId(), names),
                open ? r.getTitle() : null,
                full && open ? r.getDetails() : null,
                fileViews,
                r.isRestricted(),
                access.access(),
                access.until(),
                access.rejectionReason(),
                r.getDoctorId().equals(userId),
                r.getCreatedAt(),
                r.getUpdatedAt());
    }

    private String name(UUID userId, Map<UUID, String> names) {
        return names.computeIfAbsent(userId,
                id -> users.findById(id).map(User::getFullName).orElse("Unknown"));
    }

    private ApiException notFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "RECORD_NOT_FOUND", "Medical record was not found.");
    }

    private static ApiException conflict(String code, String message) {
        return new ApiException(HttpStatus.CONFLICT, code, message);
    }

    private static ApiException badFile(String message) {
        return new ApiException(HttpStatus.BAD_REQUEST, "INVALID_FILE", message, Map.of("file", message));
    }
}
