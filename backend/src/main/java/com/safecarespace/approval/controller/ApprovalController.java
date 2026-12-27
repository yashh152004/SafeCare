package com.safecarespace.approval.controller;

import com.safecarespace.approval.dto.AccessRequestResponse;
import com.safecarespace.approval.dto.ApprovalRequestResponse;
import com.safecarespace.approval.dto.ApprovalVoteRequest;
import com.safecarespace.approval.service.ApprovalService;
import com.safecarespace.auth.storage.CertificateStorageService;
import com.safecarespace.security.CurrentUserProvider;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin/approvals")
@PreAuthorize("hasRole('ADMIN')")
public class ApprovalController {

    private final ApprovalService approvalService;
    private final CurrentUserProvider currentUserProvider;

    public ApprovalController(
            ApprovalService approvalService,
            CurrentUserProvider currentUserProvider
    ) {
        this.approvalService = approvalService;
        this.currentUserProvider = currentUserProvider;
    }

    @GetMapping("/pending")
    public ResponseEntity<List<ApprovalRequestResponse>> getPendingApprovals() {
        return ResponseEntity.ok(
                approvalService.getPendingRequests(currentUserProvider.getCurrentUserId())
        );
    }

    @GetMapping("/history")
    public ResponseEntity<List<ApprovalRequestResponse>> getApprovalHistory() {
        return ResponseEntity.ok(
                approvalService.getApprovalHistory(currentUserProvider.getCurrentUserId())
        );
    }

    @GetMapping("/access-requests")
    public ResponseEntity<List<AccessRequestResponse>> getAccessRequests() {
        return ResponseEntity.ok(
                approvalService.getAccessRequests(currentUserProvider.getCurrentUserId())
        );
    }

    @GetMapping("/{requestId}/certificate")
    public ResponseEntity<byte[]> getDoctorCertificate(@PathVariable UUID requestId) {
        CertificateStorageService.StoredCertificate certificate =
                approvalService.getCertificateForRequest(requestId);
        return ResponseEntity.ok()
                .contentType(certificate.mediaType())
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + certificate.filename() + "\"")
                .header(HttpHeaders.CACHE_CONTROL, "no-store, private")
                .header("X-Content-Type-Options", "nosniff")
                .body(certificate.content());
    }

    @PostMapping("/{requestId}/vote")
    public ResponseEntity<ApprovalRequestResponse> submitVote(
            @PathVariable UUID requestId,
            @Valid @RequestBody ApprovalVoteRequest voteRequest
    ) {
        return ResponseEntity.ok(
                approvalService.submitVote(
                        requestId,
                        currentUserProvider.getCurrentUserId(),
                        voteRequest
                )
        );
    }
}
