package com.safecarespace.audit;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

/** Saves who did what. Never pass medical text or passwords here. */
@Service
public class AuditService {

    private final AuditRepository entries;

    public AuditService(AuditRepository entries) {
        this.entries = entries;
    }

    /** Saved together with the action itself. */
    @Transactional
    public void record(UUID userId, String action, String targetType, UUID targetId) {
        entries.save(new AuditEntry(userId, action, targetType, targetId));
    }

    /** For an attempt that was refused. Saved on its own, because the refused action is undone. */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void recordRefused(UUID userId, String action, String targetType, UUID targetId) {
        entries.save(new AuditEntry(userId, action, targetType, targetId));
    }
}
