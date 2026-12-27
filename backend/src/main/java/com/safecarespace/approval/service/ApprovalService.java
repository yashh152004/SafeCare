package com.safecarespace.approval.service;

import com.safecarespace.approval.dto.AccessRequestResponse;
import com.safecarespace.approval.dto.ApprovalRequestResponse;
import com.safecarespace.approval.dto.ApprovalVoteRequest;
import com.safecarespace.approval.dto.ApprovalVoteResponse;
import com.safecarespace.approval.entity.ApprovalRequest;
import com.safecarespace.approval.entity.ApprovalVote;
import com.safecarespace.approval.repository.ApprovalRequestRepository;
import com.safecarespace.approval.repository.ApprovalVoteRepository;
import com.safecarespace.audit.AuditService;
import com.safecarespace.auth.storage.CertificateStorageService;
import com.safecarespace.common.enums.AccountStatus;
import com.safecarespace.common.enums.ApprovalDecision;
import com.safecarespace.common.enums.ApprovalStatus;
import com.safecarespace.common.enums.UserRole;
import com.safecarespace.common.exception.ApiException;
import com.safecarespace.medicalrecord.MedicalRecord;
import com.safecarespace.medicalrecord.MedicalRecordRepository;
import com.safecarespace.user.entity.User;
import com.safecarespace.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Three-administrator independent approval service for Doctor registrations
 * and for access to restricted medical records.
 *
 * Rules:
 * - All 3 independent administrators must approve before a Doctor account becomes ACTIVE.
 * - Any single rejection (with a mandatory reason) immediately blocks activation (REJECTED).
 * - Three approvals open a restricted record for 24 hours. A rejection closes only that request.
 * - Each administrator can vote only once per request and cannot vote on their own account.
 */
@Service
public class ApprovalService {

    public static final int REQUIRED_ADMIN_APPROVALS = 3;
    public static final Duration ACCESS_DURATION = Duration.ofHours(24);

    private final ApprovalRequestRepository approvalRequestRepository;
    private final ApprovalVoteRepository approvalVoteRepository;
    private final UserRepository userRepository;
    private final CertificateStorageService certificateStorageService;
    private final MedicalRecordRepository medicalRecordRepository;
    private final AuditService auditService;

    public ApprovalService(
            ApprovalRequestRepository approvalRequestRepository,
            ApprovalVoteRepository approvalVoteRepository,
            UserRepository userRepository,
            CertificateStorageService certificateStorageService,
            MedicalRecordRepository medicalRecordRepository,
            AuditService auditService
    ) {
        this.approvalRequestRepository = approvalRequestRepository;
        this.approvalVoteRepository = approvalVoteRepository;
        this.userRepository = userRepository;
        this.certificateStorageService = certificateStorageService;
        this.medicalRecordRepository = medicalRecordRepository;
        this.auditService = auditService;
    }

    @Transactional
    public ApprovalRequest createDoctorRegistrationRequest(User doctor) {
        ApprovalRequest request = new ApprovalRequest();
        request.setRequestType(ApprovalRequest.REGISTRATION);
        request.setTargetUserId(doctor.getId());
        request.setStatus(ApprovalStatus.PENDING);
        return approvalRequestRepository.save(request);
    }

    @Transactional(readOnly = true)
    public List<ApprovalRequestResponse> getPendingRequests(UUID currentAdminId) {
        return approvalRequestRepository
                .findByRequestTypeAndStatusOrderByCreatedAtDesc(ApprovalRequest.REGISTRATION, ApprovalStatus.PENDING)
                .stream()
                .map(req -> toResponse(req, currentAdminId))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ApprovalRequestResponse> getApprovalHistory(UUID currentAdminId) {
        return approvalRequestRepository
                .findByRequestTypeAndStatusInOrderByUpdatedAtDesc(
                        ApprovalRequest.REGISTRATION,
                        List.of(ApprovalStatus.APPROVED, ApprovalStatus.REJECTED))
                .stream()
                .map(req -> toResponse(req, currentAdminId))
                .toList();
    }

    /** Requests to open restricted records, newest first. */
    @Transactional(readOnly = true)
    public List<AccessRequestResponse> getAccessRequests(UUID currentAdminId) {
        return approvalRequestRepository
                .findByRequestTypeOrderByCreatedAtDesc(ApprovalRequest.RESTRICTED_ACCESS)
                .stream()
                .map(req -> toAccessResponse(req, currentAdminId))
                .toList();
    }

    @Transactional
    public ApprovalRequestResponse submitVote(
            UUID requestId,
            UUID adminUserId,
            ApprovalVoteRequest voteRequest
    ) {
        User admin = userRepository.findById(adminUserId)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.UNAUTHORIZED,
                        "UNAUTHORIZED",
                        "Authenticated administrator account not found."
                ));

        if (admin.getRole() != UserRole.ADMIN || admin.getAccountStatus() != AccountStatus.ACTIVE) {
            throw new ApiException(
                    HttpStatus.FORBIDDEN,
                    "ACCESS_DENIED",
                    "Only active administrators can vote on approvals."
            );
        }

        ApprovalRequest request = approvalRequestRepository.findForUpdate(requestId)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND,
                        "APPROVAL_REQUEST_NOT_FOUND",
                        "Approval request was not found."
                ));

        if (request.getStatus() != ApprovalStatus.PENDING) {
            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "APPROVAL_ALREADY_DECIDED",
                    "This approval request has already been finalized."
            );
        }

        if (request.getTargetUserId().equals(adminUserId)) {
            throw new ApiException(
                    HttpStatus.FORBIDDEN,
                    "SELF_VOTE_FORBIDDEN",
                    "An administrator cannot vote on their own registration."
            );
        }

        if (approvalVoteRepository.existsByApprovalRequestIdAndAdminUserId(requestId, adminUserId)) {
            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "DUPLICATE_VOTE",
                    "You have already submitted your decision for this request."
            );
        }

        String trimmedReason = voteRequest.getReason() != null ? voteRequest.getReason().trim() : null;
        if (voteRequest.getDecision() == ApprovalDecision.REJECTED
                && (trimmedReason == null || trimmedReason.isBlank())) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "REJECTION_REASON_REQUIRED",
                    "A reason is required when rejecting a request.",
                    Map.of("reason", "Please provide a reason for rejection.")
            );
        }

        ApprovalVote vote = new ApprovalVote();
        vote.setApprovalRequestId(request.getId());
        vote.setAdminUserId(admin.getId());
        vote.setAdminName(admin.getFullName());
        vote.setAdminEmail(admin.getEmail());
        vote.setDecision(voteRequest.getDecision());
        vote.setReason((trimmedReason == null || trimmedReason.isBlank()) ? null : trimmedReason);
        approvalVoteRepository.save(vote);
        auditService.record(adminUserId, "VOTE_" + voteRequest.getDecision(), "APPROVAL_REQUEST", request.getId());

        // A decision about a record must never change the doctor's account
        boolean forAccount = !ApprovalRequest.RESTRICTED_ACCESS.equals(request.getRequestType());

        User targetUser = userRepository.findById(request.getTargetUserId())
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND,
                        "USER_NOT_FOUND",
                        "Target doctor account could not be found."
                ));

        if (voteRequest.getDecision() == ApprovalDecision.REJECTED) {
            request.setStatus(ApprovalStatus.REJECTED);
            request.setRejectionReason(trimmedReason);
            approvalRequestRepository.save(request);
            if (forAccount) {
                targetUser.setAccountStatus(AccountStatus.REJECTED);
                userRepository.save(targetUser);
            }
        } else {
            long approvals = approvalVoteRepository.countByApprovalRequestIdAndDecision(
                    request.getId(),
                    ApprovalDecision.APPROVED
            );
            if (approvals >= REQUIRED_ADMIN_APPROVALS) {
                request.setStatus(ApprovalStatus.APPROVED);
                if (forAccount) {
                    targetUser.setAccountStatus(AccountStatus.ACTIVE);
                    userRepository.save(targetUser);
                } else {
                    request.setExpiresAt(Instant.now().plus(ACCESS_DURATION));
                }
                approvalRequestRepository.save(request);
            }
        }

        return toResponse(request, adminUserId);
    }

    @Transactional(readOnly = true)
    public CertificateStorageService.StoredCertificate getCertificateForRequest(UUID requestId) {
        ApprovalRequest request = approvalRequestRepository.findById(requestId)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND,
                        "APPROVAL_REQUEST_NOT_FOUND",
                        "Approval request was not found."
                ));

        User applicant = userRepository.findById(request.getTargetUserId())
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND,
                        "USER_NOT_FOUND",
                        "Applicant account was not found."
                ));

        if (applicant.getCertificateReference() == null || applicant.getCertificateReference().isBlank()) {
            throw new ApiException(
                    HttpStatus.NOT_FOUND,
                    "CERTIFICATE_NOT_FOUND",
                    "No medical certificate was uploaded for this application."
            );
        }

        return certificateStorageService.loadCertificate(applicant.getCertificateReference());
    }

    private AccessRequestResponse toAccessResponse(ApprovalRequest request, UUID currentAdminId) {
        MedicalRecord record = medicalRecordRepository.findById(request.getMedicalRecordId()).orElse(null);
        List<ApprovalVote> votes = approvalVoteRepository
                .findByApprovalRequestIdOrderByDecidedAtAsc(request.getId());
        List<String> approvedBy = votes.stream()
                .filter(v -> v.getDecision() == ApprovalDecision.APPROVED)
                .map(ApprovalVote::getAdminName)
                .toList();

        return new AccessRequestResponse(
                request.getId(),
                request.getStatus(),
                nameOf(request.getTargetUserId()),
                record == null ? "Unknown" : nameOf(record.getPatientId()),
                record == null ? "Unknown" : nameOf(record.getDoctorId()),
                record == null ? null : record.getCreatedAt(),
                request.getAccessReason(),
                approvedBy.size(),
                REQUIRED_ADMIN_APPROVALS,
                approvedBy,
                votes.stream()
                        .filter(v -> v.getAdminUserId().equals(currentAdminId))
                        .map(ApprovalVote::getDecision)
                        .findFirst()
                        .orElse(null),
                request.getRejectionReason(),
                request.getCreatedAt(),
                request.getExpiresAt()
        );
    }

    private String nameOf(UUID userId) {
        return userRepository.findById(userId).map(User::getFullName).orElse("Unknown");
    }

    private ApprovalRequestResponse toResponse(ApprovalRequest request, UUID currentAdminId) {
        User applicant = userRepository.findById(request.getTargetUserId()).orElse(null);
        List<ApprovalVote> votes = approvalVoteRepository
                .findByApprovalRequestIdOrderByDecidedAtAsc(request.getId());

        int approvalsCount = (int) votes.stream()
                .filter(v -> v.getDecision() == ApprovalDecision.APPROVED)
                .count();

        ApprovalVote currentAdminVote = votes.stream()
                .filter(v -> v.getAdminUserId().equals(currentAdminId))
                .findFirst()
                .orElse(null);

        List<ApprovalVoteResponse> voteResponses = votes.stream()
                .map(v -> new ApprovalVoteResponse(
                        v.getId(),
                        v.getAdminUserId(),
                        v.getAdminName(),
                        v.getAdminEmail(),
                        v.getDecision(),
                        v.getReason(),
                        v.getDecidedAt()
                ))
                .toList();

        return new ApprovalRequestResponse(
                request.getId(),
                request.getRequestType(),
                request.getStatus(),
                request.getTargetUserId(),
                applicant != null ? applicant.getFullName() : "Unknown",
                applicant != null ? applicant.getEmail() : "",
                applicant != null ? applicant.getPhone() : "",
                applicant != null ? applicant.getRole() : UserRole.DOCTOR,
                applicant != null ? applicant.getAccountStatus() : AccountStatus.PENDING_APPROVAL,
                applicant != null ? applicant.getRegistrationNumber() : null,
                applicant != null ? applicant.getSpecialisation() : null,
                applicant != null ? applicant.getQualification() : null,
                applicant != null ? applicant.getOrganisation() : null,
                applicant != null
                        && applicant.getCertificateReference() != null
                        && !applicant.getCertificateReference().isBlank(),
                approvalsCount,
                REQUIRED_ADMIN_APPROVALS,
                currentAdminVote != null,
                currentAdminVote != null ? currentAdminVote.getDecision() : null,
                request.getRejectionReason(),
                voteResponses,
                request.getCreatedAt(),
                request.getUpdatedAt()
        );
    }
}
