-- SafeCare Space: made-up starting data for development
-- Path in the repository: database/seed.sql
-- Run once, after schema.sql. Every person here is fictional.
-- All accounts share the demo password below. Change it before the site goes online.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO users (full_name, email, phone, password_hash, role, account_status,
                   date_of_birth, registration_number, specialisation, qualification, organisation)
SELECT v.full_name, v.email, v.phone, crypt('SafeCare@Demo1', gen_salt('bf', 10)),
       v.role, v.account_status, v.date_of_birth::date,
       v.registration_number, v.specialisation, v.qualification, v.organisation
FROM (VALUES
    ('Admin One',      'admin1@safecare.test',    '+91 9000000001', 'ADMIN',          'ACTIVE',           NULL,         NULL,        NULL,         NULL,                NULL),
    ('Admin Two',      'admin2@safecare.test',    '+91 9000000002', 'ADMIN',          'ACTIVE',           NULL,         NULL,        NULL,         NULL,                NULL),
    ('Admin Three',    'admin3@safecare.test',    '+91 9000000003', 'ADMIN',          'ACTIVE',           NULL,         NULL,        NULL,         NULL,                NULL),
    ('Dr Demo Rao',    'doctor@safecare.test',    '+91 9000000004', 'DOCTOR',         'ACTIVE',           NULL,         'DEMO-1001', 'Radiology',  'MD Radiology',      'Demo Hospital'),
    ('Dr Demo Sen',    'newdoctor@safecare.test', '+91 9000000005', 'DOCTOR',         'PENDING_APPROVAL', NULL,         'DEMO-1002', 'Cardiology', 'MD Cardiology',     'Demo Hospital'),
    ('Patient Demo A', 'patient1@safecare.test',  '+91 9000000007', 'PATIENT',        'ACTIVE',           '1990-01-15', NULL,        NULL,         NULL,                NULL),
    ('Patient Demo B', 'patient2@safecare.test',  '+91 9000000008', 'PATIENT',        'ACTIVE',           '1985-06-20', NULL,        NULL,         NULL,                NULL),
    ('Safety Demo',    'safety@safecare.test',    '+91 9000000009', 'SAFETY_OFFICER', 'ACTIVE',           NULL,         'DEMO-3001', NULL,         NULL,                'Demo Hospital')
) AS v(full_name, email, phone, role, account_status, date_of_birth,
       registration_number, specialisation, qualification, organisation);

-- The new doctor has two approvals out of three, so must not be able to log in
INSERT INTO approval_requests (request_type, target_user_id)
SELECT 'REGISTRATION', id FROM users WHERE email = 'newdoctor@safecare.test';

INSERT INTO approval_votes (approval_request_id, admin_user_id, admin_name, admin_email, decision)
SELECT r.id, a.id, a.full_name, a.email, 'APPROVED'
FROM approval_requests r
JOIN users a ON a.email IN ('admin1@safecare.test', 'admin2@safecare.test')
WHERE r.request_type = 'REGISTRATION';

-- Patient A is connected to the doctor, with an appointment in 7 days at 10:30 am Indian time.
-- Patient B is connected to nobody.
INSERT INTO connections (patient_id, doctor_id, status, decided_at, appointment_at)
SELECT p.id, d.id, 'ACCEPTED', now(),
       (current_date + 7 + time '10:30') AT TIME ZONE 'Asia/Kolkata'
FROM users p, users d
WHERE p.email = 'patient1@safecare.test'
  AND d.email = 'doctor@safecare.test';

INSERT INTO medical_records (patient_id, doctor_id, title, details, restricted)
SELECT p.id, d.id, r.title, r.details, r.restricted
FROM users p, users d,
     (VALUES ('Routine check-up', 'Demo text for a normal record.', FALSE),
             ('Specialist note',  'Demo text for a restricted record.', TRUE)
     ) AS r(title, details, restricted)
WHERE p.email = 'patient1@safecare.test'
  AND d.email = 'doctor@safecare.test';

-- Expected: doctor 31 mSv RED (the old reading is ignored), safety officer 22 AMBER
INSERT INTO dose_readings (person_id, recorded_by_id, amount_msv, reading_date, note)
SELECT u.id, o.id, d.amount, current_date - d.days_ago, d.note
FROM (VALUES
    ('doctor@safecare.test',    18.0,   30, 'Demo reading'),
    ('doctor@safecare.test',    13.0,   90, 'Demo reading'),
    ('doctor@safecare.test',    15.0,  500, 'Older than 12 months, must not count'),
    ('safety@safecare.test',    22.0,   60, 'Demo reading')
) AS d(email, amount, days_ago, note)
JOIN users u ON u.email = d.email
JOIN users o ON o.email = 'safety@safecare.test';
