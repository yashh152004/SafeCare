package com.safecarespace.radiation;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DoseReadingRepository extends JpaRepository<DoseReading, UUID> {
    List<DoseReading> findByPersonIdOrderByReadingDateDesc(UUID personId);
    List<DoseReading> findAllByOrderByReadingDateDescCreatedAtDesc();
    List<DoseReading> findTop10ByOrderByReadingDateDescCreatedAtDesc();
}