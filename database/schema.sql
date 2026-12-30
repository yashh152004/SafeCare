-- SafeCare Space: shared database schema
-- Path in the repository: database/schema.sql
-- Run once on an empty database, then run seed.sql.
-- Change this file only through a pull request that all three members have seen.
--
-- Table and column names match the server code. If you rename one here,
-- rename it in the Java class too, or the server will not start.

CREATE TABLE users (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name             VARCHAR(150) NOT NULL,
    email                 VARCHAR(255) NOT NULL UNIQUE,
    phone                 VARCHAR(30)  NOT NULL,
    password_hash         VARCHAR(255) NOT NULL,           -- BCrypt, never the real password
    role                  VARCHAR(32)  NOT NULL
        CHECK (role IN ('PATIENT','DOCTOR','SAFETY_OFFICER','ADMIN')),
    account_status        VARCHAR(32)  NOT NULL DEFAULT 'PENDING_APPROVAL'
        CHECK (account_status IN ('PENDING_APPROVAL','ACTIVE','REJECTED','SUSPENDED')),
    date_of_birth         DATE,                            -- patients
    gender                VARCHAR(30),
    registration_number   VARCHAR(100),                    -- licence or employee number
    specialisation        VARCHAR(120),                    -- doctors
    qualification         VARCHAR(150),                    -- doctors
    organisation          VARCHAR(200),
    certificate_reference VARCHAR(512),                    -- where the certificate file is kept
    created_at            TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at            TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CHECK (role <> 'DOCTOR' OR registration_number IS NOT NULL)
);
-- The same email cannot sign up twice, even with different capital letters
CREATE UNIQUE INDEX users_email_unique ON users (lower(email));

-- Doctors' certificate pictures (JPG or PNG)
CREATE TABLE certificate_files (
    reference    VARCHAR(512) PRIMARY KEY,                 -- same value as users.certificate_reference
    file_name    VARCHAR(200) NOT NULL,
    content_type VARCHAR(40)  NOT NULL
        CHECK (content_type IN ('image/jpeg','image/png')),
    content      BYTEA NOT NULL,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE connections (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id  UUID NOT NULL REFERENCES users(id),
    doctor_id   UUID NOT NULL REFERENCES users(id),
    status      VARCHAR(16) NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING','ACCEPTED','REJECTED','ENDED')),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    decided_at  TIMESTAMPTZ,                               -- when the doctor accepted or rejected
    appointment_at TIMESTAMPTZ,                            -- set by the doctor when accepting
    -- Filled in only when the patient or the doctor ends the connection
    ended_by_id UUID REFERENCES users(id),
    end_reason  VARCHAR(500),
    ended_at    TIMESTAMPTZ,
    UNIQUE (patient_id, doctor_id),
    CHECK (patient_id <> doctor_id),
    -- An accepted connection always has an appointment; the others never do
    CONSTRAINT connections_appointment_when_accepted
        CHECK ((status = 'ACCEPTED') = (appointment_at IS NOT NULL)),
    CHECK (status <> 'ENDED'
        OR (ended_by_id IS NOT NULL AND ended_at IS NOT NULL
            AND length(trim(coalesce(end_reason, ''))) > 0)),
    CHECK (ended_by_id IS NULL OR ended_by_id IN (patient_id, doctor_id))
);
CREATE INDEX connections_doctor ON connections (doctor_id, status);
-- A doctor cannot give two patients the same date and time
CREATE UNIQUE INDEX connections_one_patient_per_slot ON connections (doctor_id, appointment_at);

CREATE TABLE medical_records (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id  UUID NOT NULL REFERENCES users(id),
    doctor_id   UUID NOT NULL REFERENCES users(id),        -- the doctor who wrote it
    title       VARCHAR(160) NOT NULL,
    details     TEXT NOT NULL,
    restricted  BOOLEAN NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX medical_records_patient ON medical_records (patient_id);

-- PDF, JPG and PNG files attached to a record, up to 5 MB each
CREATE TABLE medical_record_files (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    record_id    UUID NOT NULL REFERENCES medical_records(id),
    file_name    VARCHAR(200) NOT NULL,
    content_type VARCHAR(40)  NOT NULL
        CHECK (content_type IN ('application/pdf','image/jpeg','image/png')),
    size_bytes   INTEGER NOT NULL,
    content      BYTEA NOT NULL,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (size_bytes = octet_length(content) AND size_bytes BETWEEN 1 AND 5242880)
);
CREATE INDEX medical_record_files_record ON medical_record_files (record_id);

-- One table for both kinds of request:
--   REGISTRATION       a new doctor account
--   RESTRICTED_ACCESS  a doctor asking to open a restricted record
CREATE TABLE approval_requests (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_type      VARCHAR(32) NOT NULL DEFAULT 'REGISTRATION'
        CHECK (request_type IN ('REGISTRATION','RESTRICTED_ACCESS')),
    target_user_id    UUID NOT NULL REFERENCES users(id),  -- the doctor the request is for
    status            VARCHAR(32) NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING','APPROVED','REJECTED')),
    rejection_reason  VARCHAR(1000),
    -- RESTRICTED_ACCESS only
    medical_record_id UUID REFERENCES medical_records(id),
    access_reason     VARCHAR(1000),                       -- why the doctor needs access
    expires_at        TIMESTAMPTZ,                         -- set when access is approved
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK ((request_type = 'REGISTRATION' AND medical_record_id IS NULL)
        OR (request_type = 'RESTRICTED_ACCESS' AND medical_record_id IS NOT NULL
            AND length(trim(coalesce(access_reason, ''))) > 0)),
    CHECK (request_type <> 'RESTRICTED_ACCESS' OR status <> 'APPROVED' OR expires_at IS NOT NULL)
);
CREATE INDEX approval_requests_status ON approval_requests (status, created_at);
-- A doctor cannot have two waiting requests for the same thing
CREATE UNIQUE INDEX approval_requests_one_registration
    ON approval_requests (target_user_id)
    WHERE status = 'PENDING' AND request_type = 'REGISTRATION';
CREATE UNIQUE INDEX approval_requests_one_access
    ON approval_requests (target_user_id, medical_record_id)
    WHERE status = 'PENDING' AND request_type = 'RESTRICTED_ACCESS';

CREATE TABLE approval_votes (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    approval_request_id UUID NOT NULL REFERENCES approval_requests(id),
    admin_user_id       UUID NOT NULL REFERENCES users(id),
    admin_name          VARCHAR(150) NOT NULL,             -- name and email at the time of voting
    admin_email         VARCHAR(255) NOT NULL,
    decision            VARCHAR(16)  NOT NULL CHECK (decision IN ('APPROVED','REJECTED')),
    reason              VARCHAR(1000),
    decided_at          TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT uq_approval_vote_per_admin UNIQUE (approval_request_id, admin_user_id),
    CHECK (decision = 'APPROVED' OR length(trim(coalesce(reason, ''))) > 0)
);

CREATE TABLE dose_readings (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    person_id      UUID NOT NULL REFERENCES users(id),
    recorded_by_id UUID NOT NULL REFERENCES users(id),     -- the safety officer who added it
    amount_msv     NUMERIC(10,3) NOT NULL CHECK (amount_msv > 0),
    reading_date   DATE NOT NULL,
    note           VARCHAR(500),
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_dose_readings_person_date ON dose_readings (person_id, reading_date);

CREATE TABLE audit_log (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID REFERENCES users(id),                 -- empty when the email is unknown
    action      VARCHAR(40) NOT NULL,                      -- for example LOGIN_FAILED, RECORD_VIEWED
    target_type VARCHAR(40),
    target_id   UUID,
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
