/**
 * Phase 6 Service Placeholder — Doctor Certificate Retrieval for Admin Review.
 * NOTE: Tesseract.js OCR extraction and regex masking run in the browser during Phase 6;
 * the backend serves uploaded doctor certificates strictly to authorised administrators.
 */
export const certificateService = {
  async listPendingDoctorCertificates(): Promise<unknown[]> {
    // TODO(Phase 6): GET /certificates/pending via apiClient
    throw new Error('Certificate review API is not implemented in Phase 1 foundation.');
  },

  async getCertificateImageUrl(_doctorUserId: string): Promise<string> {
    // TODO(Phase 6): GET /certificates/{doctorUserId} via apiClient
    throw new Error('Certificate fetch API is not implemented in Phase 1 foundation.');
  },
};
