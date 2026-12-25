-- =============================================================================
-- SafeCare Space - Phase 1A Initial Users Table Schema (PostgreSQL / Neon)
-- =============================================================================
-- IMPORTANT:
-- 1. Phase 1A implements only the `users` table required for registration,
--    authentication, password management, and profile management.
-- 2. Tables for Phases 2-6 (approval_requests, approval_votes, connections,
--    medical_records, dose_readings, audit_log) will reference `users(id)`
--    using UUID foreign keys in their respective phases.
-- 3. Do not modify this table without team lead coordination.
-- =============================================================================

CREATE TABLE IF NOT EXISTS users (
    id                    UUID         PRIMARY KEY,
    full_name             VARCHAR(150) NOT NULL,
    email                 VARCHAR(255) NOT NULL UNIQUE,
    phone                 VARCHAR(30)  NOT NULL,
    password_hash         VARCHAR(255) NOT NULL,
    role                  VARCHAR(32)  NOT NULL,
    account_status        VARCHAR(32)  NOT NULL DEFAULT 'PENDING_APPROVAL',
    date_of_birth         DATE,
    gender                VARCHAR(30),
    registration_number   VARCHAR(100),
    specialisation        VARCHAR(120),
    qualification         VARCHAR(150),
    organisation          VARCHAR(200),
    certificate_reference VARCHAR(512),
    created_at            TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at            TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_users_role CHECK (
        role IN ('ADMIN', 'PATIENT', 'DOCTOR', 'NURSE', 'SAFETY_OFFICER', 'ASTRONAUT')
    ),
    CONSTRAINT chk_users_account_status CHECK (
        account_status IN ('PENDING_APPROVAL', 'ACTIVE', 'REJECTED', 'SUSPENDED')
    )
);

CREATE INDEX IF NOT EXISTS idx_users_role ON users (role);
CREATE INDEX IF NOT EXISTS idx_users_account_status ON users (account_status);
