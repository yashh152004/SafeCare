import { Card, PlaceholderSection } from '@/components/common';

export function OcrIntegrationPlaceholder() {
  return (
    <Card title="Document Text Extraction" subtitle="Client-side certificate reading">
      <PlaceholderSection
        title="No certificate selected"
        description="Select a doctor's uploaded JPG or PNG certificate from the queue to extract and mask sensitive personal identifiers."
      />
    </Card>
  );
}

export function CertificateComparisonPlaceholder() {
  return (
    <Card title="Registration Field Comparison" subtitle="Name and licence consistency check">
      <PlaceholderSection
        title="Comparison results"
        description="Extracted doctor name and licence number will be compared against the submitted registration form to assist your review."
      />
    </Card>
  );
}
