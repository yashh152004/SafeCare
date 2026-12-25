-- =============================================================================
-- SafeCare Space - Shared PostgreSQL Database Schema (Phase 1 Foundation)
-- =============================================================================
-- IMPORTANT:
-- 1. All team members share this schema. Do not modify tables or columns
--    without coordinating with the team lead.
-- 2. This Phase 1 file defines the structural foundation for the 7 agreed tables.
--    Review and refine indexes, check constraints, and migration tooling as
--    each module enters implementation.
-- =============================================================================

-- 1. users (Phase 1: Authentication & Identity)
CREATE TABLE IF NOT EXISTS users (
    id              BIGSERIAL PRIMARY KEY,
    full_name       VARCHAR(150) NOT NULL,
    email           VARCHAR(255) NOT NULL UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    role            VARCHAR(32)  NOT NULL, -- ADMIN, PATIENT, DOCTOR, NURSE, SAFETY_OFFICER, ASTRONAUT
    admin_slot      SMALLINT,              -- Optional: 1, 2, or 3 for the three independent admin accounts
    account_status  VARCHAR(32)  NOT NULL DEFAULT 'PENDING_APPROVAL', -- PENDING_APPROVAL, ACTIVE, REJECTED, SUSPENDED
    licence_number  VARCHAR(100),          -- Optional: applicable for DOCTOR registrations
    certificate_ref VARCHAR(512),          -- Optional: secure storage reference for doctor certificate
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 2. approval_requests (Phase 2: Three-Level Admin Approval; Phase 4: Restricted Access Requests)
CREATE TABLE IF NOT EXISTS approval_requests (
    id                  BIGSERIAL PRIMARY KEY,
    request_type        VARCHAR(32)  NOT NULL, -- REGISTRATION, RESTRICTED_ACCESS
    target_user_id      BIGINT       NOT NULL REFERENCES users(id),
    requested_by_id     BIGINT       REFERENCES users(id),
    medical_record_id   BIGINT,                -- Populated for RESTRICTED_ACCESS requests (Phase 4)
    status              VARCHAR(32)  NOT NULL DEFAULT 'PENDING', -- PENDING, APPROVED, REJECTED, EXPIRED
    reason              TEXT,
    expires_at          TIMESTAMPTZ,           -- Time-limited expiry for restricted medical record access
    created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 3. approval_votes (Phase 2: Individual Administrator Decisions)
CREATE TABLE IF NOT EXISTS approval_votes (
    id                  BIGSERIAL PRIMARY KEY,
    approval_request_id BIGINT       NOT NULL REFERENCES approval_requests(id),
    admin_user_id       BIGINT       NOT NULL REFERENCES users(id),
    decision            VARCHAR(16)  NOT NULL, -- APPROVED, REJECTED
    reason              TEXT,                  -- Required when decision = REJECTED
    decided_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_approval_vote_per_admin UNIQUE (approval_request_id, admin_user_id)
);

-- 4. connections (Phase 3: Patient-Doctor Connections and Nurse Assignment)
CREATE TABLE IF NOT EXISTS connections (
    id                  BIGSERIAL PRIMARY KEY,
    patient_id          BIGINT       NOT NULL REFERENCES users(id),
    doctor_id           BIGINT       NOT NULL REFERENCES users(id),
    assigned_nurse_id   BIGINT       REFERENCES users(id),
    status              VARCHAR(32)  NOT NULL DEFAULT 'PENDING', -- PENDING, ACCEPTED, REJECTED
    created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 5. medical_records (Phase 4: Medical Records and Restricted Access)
CREATE TABLE IF NOT EXISTS medical_records (
    id                  BIGSERIAL PRIMARY KEY,
    patient_id          BIGINT       NOT NULL REFERENCES users(id),
    created_by_doctor_id BIGINT      NOT NULL REFERENCES users(id),
    title               VARCHAR(200) NOT NULL,
    summary             TEXT         NOT NULL,
    classification      VARCHAR(32)  NOT NULL DEFAULT 'NORMAL', -- NORMAL, RESTRICTED
    created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 6. dose_readings (Phase 5: Radiation Safety)
-- Note: Cumulative totals and GREEN/AMBER/RED statuses are calculated dynamically
-- by the backend rather than persisted on this table.
CREATE TABLE IF NOT EXISTS dose_readings (
    id                  BIGSERIAL PRIMARY KEY,
    person_id           BIGINT        NOT NULL REFERENCES users(id),
    recorded_by_id      BIGINT        REFERENCES users(id),
    amount_msv          NUMERIC(10,3) NOT NULL CHECK (amount_msv > 0),
    reading_date        DATE          NOT NULL,
    note                TEXT,
    created_at          TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- 7. audit_log (Phase 6: Append-Only Activity History and Security Alerts)
-- Note: Application permissions must keep this table append-only.
CREATE TABLE IF NOT EXISTS audit_log (
    id                  BIGSERIAL PRIMARY KEY,
    actor_user_id       BIGINT       REFERENCES users(id),
    event_type          VARCHAR(64)  NOT NULL,
    target_entity       VARCHAR(64),
    target_entity_id    BIGINT,
    outcome             VARCHAR(32)  NOT NULL, -- SUCCESS, FAILURE, ALERT
    details             TEXT,
    created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- TODO(Phase 2-6): Add foreign key constraint from approval_requests.medical_record_id
--                  to medical_records(id) and add query performance indexes once query
--                  patterns are finalised by each module owner.
