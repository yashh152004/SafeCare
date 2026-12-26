package com.safecarespace.auth.storage;

import org.springframework.http.MediaType;
import org.springframework.web.multipart.MultipartFile;

/**
 * Storage abstraction for private doctor medical certificates.
 * Implementations must keep uploaded files private (never publicly web-accessible)
 * and return an opaque storage reference rather than a public URL.
 */
public interface CertificateStorageService {

    record StoredCertificate(byte[] content, MediaType mediaType, String filename) {
    }

    /**
     * Validates and stores a doctor's uploaded certificate image.
     *
     * @param file uploaded multipart file (JPG, JPEG, or PNG)
     * @return opaque private storage reference
     */
    String storeCertificate(MultipartFile file);

    /**
     * Loads a previously stored private certificate for authorized admin review.
     *
     * @param certificateReference opaque storage reference saved on the User entity
     * @return stored certificate bytes, media type, and sanitized filename
     */
    StoredCertificate loadCertificate(String certificateReference);
}
