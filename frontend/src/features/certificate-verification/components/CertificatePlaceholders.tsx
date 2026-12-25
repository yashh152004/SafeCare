import { Card, PlaceholderSection } from '@/components/common';

export function OcrIntegrationPlaceholder() {
  return (
    <Card title="Browser OCR Extraction" subtitle="Tesseract.js + regex masking (Phase 6)">
      <PlaceholderSection
        title="OCR & Sensitive Information Masking"
        description="Reserved for opening uploaded JPG/PNG doctor certificates, extracting text in the browser with Tesseract.js, and masking phone numbers, email addresses, and Aadhaar numbers via regex before display."
        phase="Phase 6"
        folderPath="frontend/src/features/certificate-verification/"
      />
    </Card>
  );
}

export function CertificateComparisonPlaceholder() {
  return (
    <Card title="Registration Field Comparison" subtitle="MATCH / MISMATCH assistance indicator">
      <PlaceholderSection
        title="Name & Licence Number Comparison"
        description="Reserved for comparing extracted doctor name and licence number against submitted registration details and displaying MATCH or MISMATCH to assist the administrator's manual decision."
        phase="Phase 6"
        folderPath="frontend/src/features/certificate-verification/"
      />
    </Card>
  );
}
