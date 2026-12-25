import { Card, PlaceholderSection } from '@/components/common';

export function RecordDetailsPlaceholder() {
  return (
    <Card title="Record Details" subtitle="Protected clinical record view">
      <PlaceholderSection
        title="No record selected"
        description="Select an authorised medical record from the table above to view its clinical details."
      />
    </Card>
  );
}

export function AddRecordPlaceholder() {
  return (
    <Card title="Add Medical Record" subtitle="Authorised physician entry">
      <PlaceholderSection
        title="New Clinical Record"
        description="Create standard or restricted medical records for your connected patients."
      />
    </Card>
  );
}

export function RestrictedAccessRequestPlaceholder() {
  return (
    <Card title="Restricted Access Request" subtitle="Time-limited authorisation">
      <PlaceholderSection
        title="Request Temporary Access"
        description="Submit a time-limited access request to open a restricted medical record."
      />
    </Card>
  );
}

export function AccessApprovalPlaceholder() {
  return (
    <Card title="Restricted Access Status" subtitle="Active and pending special permissions">
      <PlaceholderSection
        title="No active restricted-access requests"
        description="Approved temporary access windows and request statuses will appear here."
      />
    </Card>
  );
}
