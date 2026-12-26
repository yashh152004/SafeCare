package com.safecarespace.approval.repository;

import com.safecarespace.approval.entity.ApprovalRequest;
import com.safecarespace.common.enums.ApprovalStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ApprovalRequestRepository extends JpaRepository<ApprovalRequest, UUID> {

    List<ApprovalRequest> findByStatusOrderByCreatedAtDesc(ApprovalStatus status);

    List<ApprovalRequest> findByStatusInOrderByUpdatedAtDesc(Collection<ApprovalStatus> statuses);

    Optional<ApprovalRequest> findFirstByTargetUserIdAndStatus(UUID targetUserId, ApprovalStatus status);
}
