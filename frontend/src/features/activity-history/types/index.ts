import type { AuditEvent } from '@/types';

/**
 * Phase 6 feature-local types for Activity History & Rule-Based Security Alerts.
 * Shared AuditEvent definition lives in '@/types'.
 */
export type SecurityAlertRule = 'FAILED_LOGIN_THRESHOLD' | 'UNUSUAL_RECORD_ACCESS';

export interface SecurityAlertItem {
  id: string;
  rule: SecurityAlertRule;
  summary: string;
  triggeredAt: string;
  relatedUserId?: string;
}

export type ActivityLogItem = AuditEvent;
