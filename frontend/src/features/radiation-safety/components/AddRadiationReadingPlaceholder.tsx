import { Card, PlaceholderSection } from '@/components/common';

export function AddRadiationReadingPlaceholder() {
  return (
    <Card title="Record Radiation Reading" subtitle="Safety Officer dose logging">
      <PlaceholderSection
        title="Dose Reading Entry"
        description="Log a positive radiation exposure reading (mSv), reading date, and optional safety notes for registered hospital staff or astronauts."
      />
    </Card>
  );
}
