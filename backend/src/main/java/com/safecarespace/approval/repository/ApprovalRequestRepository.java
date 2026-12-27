package com.safecarespace.approval.repository;

import com.safecarespace.approval.entity.ApprovalRequest;
import com.safecarespace.common.enums.ApprovalStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ApprovalRequestRepository extends JpaRepository<ApprovalRequest, UUID> {

    List<ApprovalRequest> findByRequestTypeAndStatusOrderByCreatedAtDesc(String requestType, ApprovalStatus status);

    List<ApprovalRequest> findByRequestTypeAndStatusInOrderByUpdatedAtDesc(
            String requestType, Collection<ApprovalStatus> statuses);

    List<ApprovalRequest> findByRequestTypeOrderByCreatedAtDesc(String requestType);

    List<ApprovalRequest> findByTargetUserIdAndRequestTypeOrderByCreatedAtDesc(UUID targetUserId, String requestType);

    /** Locks the row, so votes sent at the same moment are counted one after the other. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from ApprovalRequest r where r.id = :id")
    Optional<ApprovalRequest> findForUpdate(@Param("id") UUID id);

    Optional<ApprovalRequest> findFirstByTargetUserIdAndStatus(UUID targetUserId, ApprovalStatus status);
}
