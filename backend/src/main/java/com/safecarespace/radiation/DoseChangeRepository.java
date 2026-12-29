package com.safecarespace.radiation;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DoseChangeRepository extends JpaRepository<DoseChange, UUID> {
    List<DoseChange> findTop50ByTargetTypeOrderByCreatedAtDesc(String targetType);
}
