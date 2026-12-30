package com.safecarespace.medicalrecord;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface MedicalRecordRepository extends JpaRepository<MedicalRecord, UUID> {

    List<MedicalRecord> findByPatientIdInOrderByCreatedAtDesc(Collection<UUID> patientIds);
}
