import { Card, PlaceholderSection } from '@/components/common';

/**
 * Phase 5 Component Placeholder — Add Radiation Reading Form (Safety Officer only).
 */
export function AddRadiationReadingPlaceholder() {
  return (
    <Card title="Add Radiation Reading" subtitle="POST /doses — Safety Officer only">
      <PlaceholderSection
        title="Dose Reading Entry Form"
        description="Reserved for recording a validated positive radiation exposure entry (amount_msv > 0) for hospital staff or astronauts."
        phase="Phase 5"
        folderPath="frontend/src/features/radiation-safety/"
        plannedItems={[
          'Select registered person (hospital staff or astronaut)',
          'Enter exposure amount in mSv (must be > 0)',
          'Select reading date and optional safety note',
        ]}
      />
    </Card>
  );
}
