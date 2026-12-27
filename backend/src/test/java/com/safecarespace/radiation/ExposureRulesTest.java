package com.safecarespace.radiation;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.math.BigDecimal;
import org.junit.jupiter.api.Test;

class ExposureRulesTest {
    private static String colour(boolean astronaut, String total) {
        return ExposureRules.colour(astronaut, new BigDecimal(total));
    }

    @Test
    void staffLimits() {
        assertEquals("GREEN", colour(false, "19.999"));
        assertEquals("AMBER", colour(false, "20"));
        assertEquals("AMBER", colour(false, "29.999"));
        assertEquals("RED", colour(false, "30"));
    }

    @Test
    void astronautLimits() {
        assertEquals("GREEN", colour(true, "399.999"));
        assertEquals("AMBER", colour(true, "400"));
        assertEquals("RED", colour(true, "600"));
    }
}