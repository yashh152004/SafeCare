package com.safecarespace.radiation;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;
import org.hibernate.annotations.CreationTimestamp;

/** One row of the dose_readings table. */
@Entity
@Table(name = "dose_readings")
public class DoseReading {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "person_id", nullable = false)
    private UUID personId;

    @Column(name = "recorded_by_id", nullable = false)
    private UUID recordedById;

    @Column(name = "amount_msv", nullable = false, precision = 10, scale = 3)
    private BigDecimal amountMsv;

    @Column(name = "reading_date", nullable = false)
    private LocalDate readingDate;

    @Column(length = 500)
    private String note;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected DoseReading() { }

    public DoseReading(UUID personId, UUID recordedById, BigDecimal amountMsv,
                       LocalDate readingDate, String note) {
        this.personId = personId;
        this.recordedById = recordedById;
        this.amountMsv = amountMsv;
        this.readingDate = readingDate;
        this.note = note;
    }

    /** Used to correct a wrong reading. The person stays the same. */
    public void correct(BigDecimal amountMsv, LocalDate readingDate, String note) {
        this.amountMsv = amountMsv;
        this.readingDate = readingDate;
        this.note = note;
    }

    public UUID getId() { return id; }
    public UUID getPersonId() { return personId; }
    public BigDecimal getAmountMsv() { return amountMsv; }
    public LocalDate getReadingDate() { return readingDate; }
    public String getNote() { return note; }
}