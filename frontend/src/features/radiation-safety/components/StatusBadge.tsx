import { Badge } from '@/components/common';
import type { RadiationStatus } from '@/types';
import { STATUS_INFO } from '../exposure';

export function StatusBadge({ status }: { status: RadiationStatus }) {
  const { badge, label } = STATUS_INFO[status];
  return (
    <Badge variant={badge}>
      {status} · {label}
    </Badge>
  );
}
