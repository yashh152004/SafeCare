import type { AuditEvent } from '@/types';
import type { SecurityAlertItem } from '../types';

/**
 * Phase 6 Service Placeholder — Append-Only Activity History & Security Alerts.
 * TODO(Phase 6): Connect to Spring Boot /audit endpoints via '@/services/api'.
 */
export const activityHistoryService = {
  async getActivityEvents(): Promise<AuditEvent[]> {
    // TODO(Phase 6): GET /audit/events (Admin only, read-only view of append-only audit_log)
    throw new Error('Activity history API is not implemented in Phase 1 foundation.');
  },

  async getSecurityAlerts(): Promise<SecurityAlertItem[]> {
    // TODO(Phase 6): GET /audit/alerts (5 failed logins; 10+ medical record opens in 10 minutes)
    throw new Error('Security alerts API is not implemented in Phase 1 foundation.');
  },
};
