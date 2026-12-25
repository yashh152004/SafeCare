import { Card, PageHeader } from '@/components/common';
import { Alert } from '@/components/feedback';
import { DataTablePlaceholder } from '@/components/tables';
import {
  CertificateComparisonPlaceholder,
  OcrIntegrationPlaceholder,
} from '../components/CertificatePlaceholders';

export function CertificateReviewPage() {
  return (
    <div className="sc-stack">
      <PageHeader
        title="Certificate Information Check"
        subtitle="Compare uploaded doctor certificate text against submitted registration details."
      />

      <Alert variant="info" title="Review Assistance Notice">
        Certificate text extraction and field comparison assist administrator review only and do
        not constitute official medical council verification. Administrators make the final
        approval or rejection decision.
      </Alert>

      <Card title="Doctor Certificates Queue">
        <DataTablePlaceholder
          columns={['Doctor Applicant', 'Submitted Licence No.', 'File Type', 'Check Status', 'Actions']}
          emptyMessage="No doctor certificates pending review."
        />
      </Card>

      <div className="sc-grid-2">
        <OcrIntegrationPlaceholder />
        <CertificateComparisonPlaceholder />
      </div>
    </div>
  );
}
