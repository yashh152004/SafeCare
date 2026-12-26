package com.safecarespace.approval.repository;

import com.safecarespace.approval.entity.ApprovalVote;
import com.safecarespace.common.enums.ApprovalDecision;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ApprovalVoteRepository extends JpaRepository<ApprovalVote, UUID> {

    List<ApprovalVote> findByApprovalRequestIdOrderByDecidedAtAsc(UUID approvalRequestId);

    boolean existsByApprovalRequestIdAndAdminUserId(UUID approvalRequestId, UUID adminUserId);

    long countByApprovalRequestIdAndDecision(UUID approvalRequestId, ApprovalDecision decision);
}
