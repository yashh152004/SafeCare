import { Card, PageHeader } from '@/components/common';
import { Alert } from '@/components/feedback';
import { DataTablePlaceholder } from '@/components/tables';
import {
  CertificateComparisonPlaceholder,
  OcrIntegrationPlaceholder,
} from '../components/CertificatePlaceholders';

/**
 * Phase 6 Placeholder Page — Certificate Review (/admin/certificates).
 * TODO(Phase 6): Connect pending doctor certificates, browser Tesseract.js extraction,
 * regex masking, and MATCH/MISMATCH comparison display.
 */
export function CertificateReviewPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Certificate Information Check"
        subtitle="Assist administrators during doctor registration review by comparing uploaded certificate text with submitted registration details."
        phaseLabel="Phase 6 Placeholder"
      />

      <Alert variant="info" title="Assistance Tool Notice">
        OCR text extraction and field comparison are basic consistency-checking assistance tools
        only. A MATCH does not prove authenticity, and a MISMATCH does not establish fraud.
        Administrators always make the final approval or rejection decision.
      </Alert>

      <Card title="Doctor Certificates Queue">
        <DataTablePlaceholder
          columns={['Doctor Applicant', 'Submitted Licence No.', 'File Type', 'Check Status', 'Actions']}
          emptyMessage="Uploaded doctor certificates will appear here in Phase 6."
        />
      </Card>

      <div className="sc-grid-2">
        <OcrIntegrationPlaceholder />
        <CertificateComparisonPlaceholder />
      </div>
    </div>
  );
}
