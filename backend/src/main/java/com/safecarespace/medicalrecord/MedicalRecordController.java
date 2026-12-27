package com.safecarespace.medicalrecord;

import com.safecarespace.medicalrecord.MedicalRecordDtos.AccessReason;
import com.safecarespace.medicalrecord.MedicalRecordDtos.FileView;
import com.safecarespace.medicalrecord.MedicalRecordDtos.NewRecord;
import com.safecarespace.medicalrecord.MedicalRecordDtos.PatientOption;
import com.safecarespace.medicalrecord.MedicalRecordDtos.RecordChange;
import com.safecarespace.medicalrecord.MedicalRecordDtos.RecordView;
import com.safecarespace.security.CurrentUserProvider;
import jakarta.validation.Valid;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/medical-records")
public class MedicalRecordController {

    private final MedicalRecordService service;
    private final CurrentUserProvider currentUser;

    public MedicalRecordController(MedicalRecordService service, CurrentUserProvider currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR')")
    public List<RecordView> list() {
        return service.list(currentUser.getCurrentUserId(), currentUser.getCurrentUserRole());
    }

    @GetMapping("/patients")
    @PreAuthorize("hasRole('DOCTOR')")
    public List<PatientOption> connectedPatients() {
        return service.connectedPatients(currentUser.getCurrentUserId());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR')")
    public RecordView open(@PathVariable("id") UUID id) {
        return service.open(id, currentUser.getCurrentUserId(), currentUser.getCurrentUserRole());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('DOCTOR')")
    public RecordView create(@Valid @RequestBody NewRecord input) {
        return service.create(currentUser.getCurrentUserId(), input);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('DOCTOR')")
    public RecordView change(@PathVariable("id") UUID id, @Valid @RequestBody RecordChange input) {
        return service.change(id, currentUser.getCurrentUserId(), input);
    }

    @PostMapping("/{id}/files")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('DOCTOR')")
    public FileView addFile(@PathVariable("id") UUID id, @RequestParam("file") MultipartFile file)
            throws IOException {
        return service.addFile(id, currentUser.getCurrentUserId(), file.getOriginalFilename(), file.getBytes());
    }

    @GetMapping("/{id}/files/{fileId}")
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR')")
    public ResponseEntity<byte[]> openFile(@PathVariable("id") UUID id, @PathVariable("fileId") UUID fileId) {
        MedicalRecordFile file = service.openFile(id, fileId,
                currentUser.getCurrentUserId(), currentUser.getCurrentUserRole());
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(file.getContentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment()
                        .filename(file.getFileName(), StandardCharsets.UTF_8).build().toString())
                .header(HttpHeaders.CACHE_CONTROL, "no-store, private")
                .header("X-Content-Type-Options", "nosniff")
                .body(file.getContent());
    }

    @PostMapping("/{id}/access-requests")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('DOCTOR')")
    public void requestAccess(@PathVariable("id") UUID id, @Valid @RequestBody AccessReason input) {
        service.requestAccess(id, currentUser.getCurrentUserId(), input.reason());
    }
}
