package com.safecarespace.radiation;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.math.BigDecimal;
import org.junit.jupiter.api.Test;

class ExposureRulesTest {
    private static String colour(String total) {
        return ExposureRules.colour(new BigDecimal(total));
    }

    @Test
    void staffLimits() {
        assertEquals("GREEN", colour("19.999"));
        assertEquals("AMBER", colour("20"));
        assertEquals("AMBER", colour("29.999"));
        assertEquals("RED", colour("30"));
    }
}