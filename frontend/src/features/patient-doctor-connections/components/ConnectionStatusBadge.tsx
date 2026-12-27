import { Badge, type BadgeVariant } from '@/components/common';
import type { ConnectionStatus } from '@/types';

const LOOK: Record<ConnectionStatus, { label: string; variant: BadgeVariant }> = {
  PENDING: { label: 'Pending', variant: 'warning' },
  ACCEPTED: { label: 'Accepted', variant: 'success' },
  REJECTED: { label: 'Rejected', variant: 'danger' },
  ENDED: { label: 'Ended', variant: 'neutral' },
};

export function ConnectionStatusBadge({ status }: { status: ConnectionStatus }) {
  return <Badge variant={LOOK[status].variant}>{LOOK[status].label}</Badge>;
}
