import { Card, PlaceholderSection } from '@/components/common';

export function RecordDetailsPlaceholder() {
  return (
    <Card title="Record Details" subtitle="Protected clinical record view">
      <PlaceholderSection
        title="Medical Record Detail Panel"
        description="Reserved for inspecting a selected medical record. Backend verifies ownership, relationship, and time-limited restricted-access expiry on every fetch."
        phase="Phase 4"
        folderPath="frontend/src/features/medical-records/"
      />
    </Card>
  );
}

export function AddRecordPlaceholder() {
  return (
    <Card title="Add Medical Record" subtitle="Doctor-only authorised entry">
      <PlaceholderSection
        title="New Medical Record Form"
        description="Reserved for doctors to create NORMAL or RESTRICTED medical records for connected patients."
        phase="Phase 4"
        folderPath="frontend/src/features/medical-records/"
        plannedItems={[
          'Select connected patient',
          'Enter title, clinical summary, and NORMAL / RESTRICTED classification',
        ]}
      />
    </Card>
  );
}

export function RestrictedAccessRequestPlaceholder() {
  return (
    <Card title="Restricted Access Request" subtitle="Time-limited special-access workflow">
      <PlaceholderSection
        title="Request Temporary Restricted Access"
        description="Reserved for requesting time-limited access to restricted records. Expired permissions are rejected by the backend even if a previous link is opened."
        phase="Phase 4"
        folderPath="frontend/src/features/medical-records/"
      />
    </Card>
  );
}

export function AccessApprovalPlaceholder() {
  return (
    <Card title="Restricted Access Approval Status" subtitle="Coordinated with Phase 2 approvals">
      <PlaceholderSection
        title="Special-Access Approval Tracking"
        description="Reserved for displaying pending, approved, or expired restricted-record access requests and remaining validity windows."
        phase="Phase 4"
        folderPath="frontend/src/features/medical-records/"
      />
    </Card>
  );
}
