package com.safecarespace.radiation;

import java.math.BigDecimal;
import java.time.LocalDate;

/** The limits and colours. Demonstration values only. */
public final class ExposureRules {
    private ExposureRules() { }

    public static LocalDate startDate(LocalDate today) {
        return today.minusYears(1);
    }

    public static String colour(BigDecimal total) {
        BigDecimal amber = BigDecimal.valueOf(20);
        BigDecimal red = BigDecimal.valueOf(30);
        if (total.compareTo(red) >= 0) return "RED";
        if (total.compareTo(amber) >= 0) return "AMBER";
        return "GREEN";
    }

    public static String message(String colour) {
        return switch (colour) {
            case "RED" -> "Not cleared for radiation duty";
            case "AMBER" -> "Close to the limit";
            default -> "Within the limit";
        };
    }
}