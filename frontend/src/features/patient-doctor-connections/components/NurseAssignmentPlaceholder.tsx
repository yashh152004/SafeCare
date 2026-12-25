import { Card, PlaceholderSection } from '@/components/common';

/**
 * Phase 3 Component Placeholder — Nurse Assignment Panel.
 * Used by Doctors to assign one authorised nurse to each connected patient.
 */
export function NurseAssignmentPlaceholder() {
  return (
    <Card title="Nurse Assignment" subtitle="Assign one nurse per connected patient">
      <PlaceholderSection
        title="Nurse Assignment Control"
        description="Reserved for selecting an approved nurse and assigning them to a connected patient. Existing patient–doctor relationships remain intact when new doctors join."
        phase="Phase 3"
        folderPath="frontend/src/features/patient-doctor-connections/"
        plannedItems={[
          'Select an active patient from the doctor roster',
          'Assign or update the single nurse linked to that patient',
        ]}
      />
    </Card>
  );
}
