-- Phase 5: radiation readings. Run once, AFTER schema.sql (needs the users table with UUID ids).
CREATE TABLE IF NOT EXISTS dose_readings (
    id             UUID          PRIMARY KEY,
    person_id      UUID          NOT NULL REFERENCES users(id),
    recorded_by_id UUID          NOT NULL REFERENCES users(id),
    amount_msv     NUMERIC(10,3) NOT NULL CHECK (amount_msv > 0),
    reading_date   DATE          NOT NULL,
    note           VARCHAR(500),
    created_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_dose_readings_person_date ON dose_readings (person_id, reading_date);