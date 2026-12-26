package com.safecarespace.approval.service;

import com.safecarespace.approval.dto.ApprovalRequestResponse;
import com.safecarespace.approval.dto.ApprovalVoteRequest;
import com.safecarespace.approval.dto.ApprovalVoteResponse;
import com.safecarespace.approval.entity.ApprovalRequest;
import com.safecarespace.approval.entity.ApprovalVote;
import com.safecarespace.approval.repository.ApprovalRequestRepository;
import com.safecarespace.approval.repository.ApprovalVoteRepository;
import com.safecarespace.auth.storage.CertificateStorageService;
import com.safecarespace.common.enums.AccountStatus;
import com.safecarespace.common.enums.ApprovalDecision;
import com.safecarespace.common.enums.ApprovalStatus;
import com.safecarespace.common.enums.UserRole;
import com.safecarespace.common.exception.ApiException;
import com.safecarespace.user.entity.User;
import com.safecarespace.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Three-administrator independent approval service for Doctor registrations.
 *
 * Rules:
 * - All 3 independent administrators must approve before a Doctor account becomes ACTIVE.
 * - Any single rejection (with a mandatory reason) immediately blocks activation (REJECTED).
 * - Each administrator can vote only once per request and cannot vote on their own account.
 */
@Service
public class ApprovalService {

    public static final int REQUIRED_ADMIN_APPROVALS = 3;

    private final ApprovalRequestRepository approvalRequestRepository;
    private final ApprovalVoteRepository approvalVoteRepository;
    private final UserRepository userRepository;
    private final CertificateStorageService certificateStorageService;

    public ApprovalService(
            ApprovalRequestRepository approvalRequestRepository,
            ApprovalVoteRepository approvalVoteRepository,
            UserRepository userRepository,
            CertificateStorageService certificateStorageService
    ) {
        this.approvalRequestRepository = approvalRequestRepository;
        this.approvalVoteRepository = approvalVoteRepository;
        this.userRepository = userRepository;
        this.certificateStorageService = certificateStorageService;
    }

    @Transactional
    public ApprovalRequest createDoctorRegistrationRequest(User doctor) {
        ApprovalRequest request = new ApprovalRequest();
        request.setRequestType("REGISTRATION");
        request.setTargetUserId(doctor.getId());
        request.setStatus(ApprovalStatus.PENDING);
        return approvalRequestRepository.save(request);
    }

    @Transactional(readOnly = true)
    public List<ApprovalRequestResponse> getPendingRequests(UUID currentAdminId) {
        return approvalRequestRepository
                .findByStatusOrderByCreatedAtDesc(ApprovalStatus.PENDING)
                .stream()
                .map(req -> toResponse(req, currentAdminId))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ApprovalRequestResponse> getApprovalHistory(UUID currentAdminId) {
        return approvalRequestRepository
                .findByStatusInOrderByUpdatedAtDesc(List.of(ApprovalStatus.APPROVED, ApprovalStatus.REJECTED))
                .stream()
                .map(req -> toResponse(req, currentAdminId))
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
                    "Only active administrators can vote on doctor approvals."
            );
        }

        ApprovalRequest request = approvalRequestRepository.findById(requestId)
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
                    "You have already submitted your decision for this doctor."
            );
        }

        String trimmedReason = voteRequest.getReason() != null ? voteRequest.getReason().trim() : null;
        if (voteRequest.getDecision() == ApprovalDecision.REJECTED
                && (trimmedReason == null || trimmedReason.isBlank())) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "REJECTION_REASON_REQUIRED",
                    "A reason is required when rejecting a doctor registration.",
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

        User targetUser = userRepository.findById(request.getTargetUserId())
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND,
                        "USER_NOT_FOUND",
                        "Target doctor account could not be found."
                ));

        if (voteRequest.getDecision() == ApprovalDecision.REJECTED) {
            request.setStatus(ApprovalStatus.REJECTED);
            request.setRejectionReason(trimmedReason);
            targetUser.setAccountStatus(AccountStatus.REJECTED);
            approvalRequestRepository.save(request);
            userRepository.save(targetUser);
        } else {
            long approvals = approvalVoteRepository.countByApprovalRequestIdAndDecision(
                    request.getId(),
                    ApprovalDecision.APPROVED
            );
            if (approvals >= REQUIRED_ADMIN_APPROVALS) {
                request.setStatus(ApprovalStatus.APPROVED);
                targetUser.setAccountStatus(AccountStatus.ACTIVE);
                approvalRequestRepository.save(request);
                userRepository.save(targetUser);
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
