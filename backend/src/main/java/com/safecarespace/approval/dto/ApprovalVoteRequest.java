package com.safecarespace.approval.dto;

import com.safecarespace.common.enums.ApprovalDecision;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class ApprovalVoteRequest {

    @NotNull(message = "Decision (APPROVED or REJECTED) is required.")
    private ApprovalDecision decision;

    @Size(max = 1000, message = "Reason must not exceed 1000 characters.")
    private String reason;

    public ApprovalDecision getDecision() {
        return decision;
    }

    public void setDecision(ApprovalDecision decision) {
        this.decision = decision;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }
}
