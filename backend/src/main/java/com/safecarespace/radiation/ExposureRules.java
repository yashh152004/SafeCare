package com.safecarespace.radiation;

import java.math.BigDecimal;
import java.time.LocalDate;

/** The limits and colours. Demonstration values only. */
public final class ExposureRules {
    private ExposureRules() { }

    public static LocalDate startDate(boolean astronaut, LocalDate today) {
        return astronaut ? LocalDate.of(1900, 1, 1) : today.minusYears(1);
    }

    public static String colour(boolean astronaut, BigDecimal total) {
        BigDecimal amber = BigDecimal.valueOf(astronaut ? 400 : 20);
        BigDecimal red = BigDecimal.valueOf(astronaut ? 600 : 30);
        if (total.compareTo(red) >= 0) return "RED";
        if (total.compareTo(amber) >= 0) return "AMBER";
        return "GREEN";
    }

    public static String message(boolean astronaut, String colour) {
        return switch (colour) {
            case "RED" -> astronaut ? "Not cleared for a space mission" : "Not cleared for radiation duty";
            case "AMBER" -> "Close to the limit";
            default -> "Within the limit";
        };
    }
}