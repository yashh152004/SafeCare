package com.safecarespace.radiation;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/** Data coming in and going out. Names match the website's types. */
public final class DoseDtos {
    private DoseDtos() { }

    public record NewReading(
            @NotNull UUID personId,
            @NotNull @Positive @Digits(integer = 7, fraction = 3) BigDecimal amountMsv,
            @NotNull LocalDate readingDate,
            @Size(max = 500) String note) { }

    public record Correction(
            @NotNull @Positive @Digits(integer = 7, fraction = 3) BigDecimal amountMsv,
            @NotNull LocalDate readingDate,
            @Size(max = 500) String note) { }

    public record Change(String id, String changedBy, String action, String details,
                         Instant createdAt) { }

    public record Reading(String id, String personId, String personName,
                          BigDecimal amountMsv, LocalDate readingDate, String note) { }

    public record Summary(String personId, String personName, String role, String measurementPeriod,
                          BigDecimal totalMsv, String status, String statusMessage,
                          List<Reading> readings) { }
}