import { Card, PlaceholderSection } from '@/components/common';

export function NurseAssignmentPlaceholder() {
  return (
    <Card title="Nurse Assignment" subtitle="Assign one nurse per connected patient">
      <PlaceholderSection
        title="Care Team Assignment"
        description="Assign an authorised nurse to a connected patient. Existing patient–doctor relationships remain unaffected when additional physicians connect."
      />
    </Card>
  );
}
