-- SafeCare Space: shared database schema
-- Path in the repository: database/schema.sql
-- Run once on an empty database, then run seed.sql.
-- Change this file only through a pull request that all three members have seen.

CREATE TABLE users (
    id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name         VARCHAR(120) NOT NULL,
    email             VARCHAR(160) NOT NULL,
    password_hash     VARCHAR(100) NOT NULL,               -- BCrypt, never the real password
    role              VARCHAR(20)  NOT NULL
        CHECK (role IN ('PATIENT','DOCTOR','NURSE','SAFETY_OFFICER','ASTRONAUT','ADMIN')),
    status            VARCHAR(10)  NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING','ACTIVE','REJECTED')),
    -- Doctors only
    licence_number    VARCHAR(60),
    specialisation    VARCHAR(100),
    certificate_image BYTEA,
    certificate_type  VARCHAR(20) CHECK (certificate_type IN ('image/jpeg','image/png')),
    created_at        TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CHECK (role <> 'DOCTOR' OR licence_number IS NOT NULL)
);
-- The same email cannot sign up twice, even with different capital letters
CREATE UNIQUE INDEX users_email_unique ON users (lower(email));

CREATE TABLE connections (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    patient_id  BIGINT NOT NULL REFERENCES users(id),
    doctor_id   BIGINT NOT NULL REFERENCES users(id),
    nurse_id    BIGINT REFERENCES users(id),               -- set by the doctor after accepting
    status      VARCHAR(10) NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING','ACCEPTED','REJECTED')),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    decided_at  TIMESTAMPTZ,
    UNIQUE (patient_id, doctor_id),
    CHECK (patient_id <> doctor_id),
    CHECK (nurse_id IS NULL OR status = 'ACCEPTED')
);

CREATE TABLE medical_records (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    patient_id  BIGINT NOT NULL REFERENCES users(id),
    doctor_id   BIGINT NOT NULL REFERENCES users(id),      -- the doctor who wrote it
    title       VARCHAR(160) NOT NULL,
    details     TEXT NOT NULL,
    restricted  BOOLEAN NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX medical_records_patient ON medical_records (patient_id);

-- One table for both kinds of request, so all voting uses the same code
CREATE TABLE approval_requests (
    id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    type         VARCHAR(20) NOT NULL CHECK (type IN ('ACCOUNT','SPECIAL_ACCESS')),
    requester_id BIGINT NOT NULL REFERENCES users(id),
    record_id    BIGINT REFERENCES medical_records(id),    -- SPECIAL_ACCESS only
    reason       TEXT,                                     -- why access is needed
    status       VARCHAR(10) NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING','APPROVED','REJECTED')),
    expires_at   TIMESTAMPTZ,                              -- set when special access is approved
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK ((type = 'ACCOUNT' AND record_id IS NULL)
        OR (type = 'SPECIAL_ACCESS' AND record_id IS NOT NULL)),
    CHECK (type <> 'SPECIAL_ACCESS' OR status <> 'APPROVED' OR expires_at IS NOT NULL)
);

CREATE TABLE approval_votes (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    request_id  BIGINT NOT NULL REFERENCES approval_requests(id),
    admin_id    BIGINT NOT NULL REFERENCES users(id),
    decision    VARCHAR(10) NOT NULL CHECK (decision IN ('APPROVE','REJECT')),
    reason      TEXT,
    voted_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (request_id, admin_id),                         -- one vote per admin
    CHECK (decision = 'APPROVE' OR length(trim(coalesce(reason, ''))) > 0)
);

CREATE TABLE dose_readings (
    id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    person_id     BIGINT NOT NULL REFERENCES users(id),
    amount_msv    NUMERIC(8,3) NOT NULL CHECK (amount_msv > 0),
    reading_date  DATE NOT NULL,
    note          TEXT
);
CREATE INDEX dose_readings_person_date ON dose_readings (person_id, reading_date);

CREATE TABLE audit_log (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id     BIGINT REFERENCES users(id),               -- empty when the email is unknown
    action      VARCHAR(40) NOT NULL,                      -- for example LOGIN_FAILED, RECORD_VIEWED
    target_type VARCHAR(40),
    target_id   BIGINT,
    details     TEXT,                                      -- no medical text or passwords here
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX audit_log_user_action_time ON audit_log (user_id, action, created_at);

-- Activity history can be added to, but not edited or deleted
CREATE FUNCTION block_audit_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'audit_log is append-only';
END;
$$;
CREATE TRIGGER audit_log_append_only
    BEFORE UPDATE OR DELETE ON audit_log
    FOR EACH ROW EXECUTE FUNCTION block_audit_change();
