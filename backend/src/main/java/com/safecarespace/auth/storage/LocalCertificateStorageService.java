package com.safecarespace.auth.storage;

import com.safecarespace.common.exception.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/**
 * Private filesystem implementation of CertificateStorageService.
 * Stores validated JPG/JPEG/PNG certificates outside the web root using randomized UUID filenames.
 * Replaceable with S3/GCS/encrypted blob storage in production without changing auth logic.
 */
@Service
public class LocalCertificateStorageService implements CertificateStorageService {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png");
    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of("image/jpeg", "image/jpg", "image/png");

    private final Path storageRoot;
    private final long maxSizeBytes;

    public LocalCertificateStorageService(
            @Value("${app.storage.certificates.dir:./private-storage/certificates}") String storageDir,
            @Value("${app.storage.certificates.max-size-bytes:5242880}") long maxSizeBytes
    ) {
        this.storageRoot = Paths.get(storageDir).toAbsolutePath().normalize();
        this.maxSizeBytes = maxSizeBytes;
    }

    @Override
    public String storeCertificate(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "CERTIFICATE_REQUIRED",
                    "A medical certificate image (JPG, JPEG, or PNG) is required for doctor registration.",
                    Map.of("certificate", "Medical certificate upload is required.")
            );
        }

        if (file.getSize() > maxSizeBytes) {
            throw new ApiException(
                    HttpStatus.PAYLOAD_TOO_LARGE,
                    "FILE_TOO_LARGE",
                    "Uploaded certificate exceeds the maximum permitted file size.",
                    Map.of("certificate", "Certificate file exceeds the maximum allowed size.")
            );
        }

        String extension = extractExtension(file.getOriginalFilename());
        String contentType = file.getContentType() != null
                ? file.getContentType().toLowerCase(Locale.ROOT)
                : "";

        if (!ALLOWED_EXTENSIONS.contains(extension) || !ALLOWED_CONTENT_TYPES.contains(contentType)) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "INVALID_FILE_FORMAT",
                    "Only JPG, JPEG, and PNG certificate images are permitted.",
                    Map.of("certificate", "Only JPG, JPEG, or PNG images are accepted.")
            );
        }

        byte[] header = readHeaderBytes(file);
        boolean isJpeg = isJpegMagic(header);
        boolean isPng = isPngMagic(header);

        if ((extension.equals("png") && !isPng)
                || ((extension.equals("jpg") || extension.equals("jpeg")) && !isJpeg)) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "INVALID_FILE_FORMAT",
                    "Uploaded file content does not match a valid JPG or PNG image.",
                    Map.of("certificate", "File content is not a valid JPG or PNG image.")
            );
        }

        try {
            Files.createDirectories(storageRoot);
            String storedFileName = UUID.randomUUID() + "." + extension;
            Path targetPath = storageRoot.resolve(storedFileName).normalize();
            if (!targetPath.startsWith(storageRoot)) {
                throw new ApiException(
                        HttpStatus.BAD_REQUEST,
                        "INVALID_FILE_PATH",
                        "Invalid certificate destination path."
                );
            }
            try (InputStream in = file.getInputStream()) {
                Files.copy(in, targetPath, StandardCopyOption.REPLACE_EXISTING);
            }
            return "cert:" + storedFileName;
        } catch (IOException ex) {
            throw new ApiException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "CERTIFICATE_STORAGE_ERROR",
                    "Unable to store certificate securely at this time."
            );
        }
    }

    private String extractExtension(String filename) {
        if (filename == null || !filename.contains(".")) {
            return "";
        }
        int lastDot = filename.lastIndexOf('.');
        if (lastDot < 0 || lastDot == filename.length() - 1) {
            return "";
        }
        return filename.substring(lastDot + 1).toLowerCase(Locale.ROOT);
    }

    private byte[] readHeaderBytes(MultipartFile file) {
        byte[] buffer = new byte[8];
        try (InputStream in = file.getInputStream()) {
            int read = in.read(buffer);
            if (read < 3) {
                return new byte[0];
            }
            return buffer;
        } catch (IOException ex) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "INVALID_FILE_FORMAT",
                    "Could not read uploaded certificate file.",
                    Map.of("certificate", "Could not read uploaded certificate file.")
            );
        }
    }

    private boolean isJpegMagic(byte[] b) {
        return b.length >= 3
                && (b[0] & 0xFF) == 0xFF
                && (b[1] & 0xFF) == 0xD8
                && (b[2] & 0xFF) == 0xFF;
    }

    private boolean isPngMagic(byte[] b) {
        return b.length >= 8
                && (b[0] & 0xFF) == 0x89
                && (b[1] & 0xFF) == 0x50
                && (b[2] & 0xFF) == 0x4E
                && (b[3] & 0xFF) == 0x47
                && (b[4] & 0xFF) == 0x0D
                && (b[5] & 0xFF) == 0x0A
                && (b[6] & 0xFF) == 0x1A
                && (b[7] & 0xFF) == 0x0A;
    }
}
