package com.safecarespace.approval.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.safecarespace.common.enums.AccountStatus;
import com.safecarespace.common.enums.ApprovalDecision;
import com.safecarespace.common.enums.ApprovalStatus;
import com.safecarespace.common.enums.UserRole;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record ApprovalRequestResponse(
        UUID id,
        String requestType,
        ApprovalStatus status,
        UUID targetUserId,
        String applicantName,
        String applicantEmail,
        String applicantPhone,
        UserRole applicantRole,
        AccountStatus applicantAccountStatus,
        String registrationNumber,
        String specialisation,
        String qualification,
        String organisation,
        boolean hasCertificate,
        int approvalsCount,
        int requiredApprovals,
        boolean currentAdminHasVoted,
        ApprovalDecision currentAdminDecision,
        String rejectionReason,
        List<ApprovalVoteResponse> votes,
        Instant createdAt,
        Instant updatedAt
) {
}
