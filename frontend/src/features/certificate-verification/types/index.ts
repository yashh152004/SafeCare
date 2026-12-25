/**
 * Phase 6 feature-local types for Certificate Information Check (OCR Assistance).
 */
export type CertificateMatchOutcome = 'MATCH' | 'MISMATCH' | 'NOT_RUN';

export interface CertificateComparisonResult {
  doctorUserId: string;
  submittedName: string;
  submittedLicenceNumber: string;
  maskedExtractedText: string;
  nameOutcome: CertificateMatchOutcome;
  licenceOutcome: CertificateMatchOutcome;
}
