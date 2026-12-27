package com.safecarespace.medicalrecord;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface MedicalRecordFileRepository extends JpaRepository<MedicalRecordFile, UUID> {

    List<MedicalRecordFileInfo> findByRecordIdOrderByCreatedAtAsc(UUID recordId);

    Optional<MedicalRecordFile> findByIdAndRecordId(UUID id, UUID recordId);

    long countByRecordId(UUID recordId);
}
