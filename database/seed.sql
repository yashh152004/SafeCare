-- SafeCare Space: made-up starting data for development
-- Path in the repository: database/seed.sql
-- Run once, after schema.sql. Every person here is fictional.
-- All accounts share the demo password below. Change it before the site goes online.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO users (full_name, email, password_hash, role, status, licence_number, specialisation)
SELECT v.full_name, v.email, crypt('SafeCare@Demo1', gen_salt('bf', 10)),
       v.role, v.status, v.licence_number, v.specialisation
FROM (VALUES
    ('Admin One',      'admin1@safecare.test',    'ADMIN',          'ACTIVE',  NULL,       NULL),
    ('Admin Two',      'admin2@safecare.test',    'ADMIN',          'ACTIVE',  NULL,       NULL),
    ('Admin Three',    'admin3@safecare.test',    'ADMIN',          'ACTIVE',  NULL,       NULL),
    ('Dr Demo Rao',    'doctor@safecare.test',    'DOCTOR',         'ACTIVE',  'DEMO-1001','Radiology'),
    ('Dr Demo Sen',    'newdoctor@safecare.test', 'DOCTOR',         'PENDING', 'DEMO-1002','Cardiology'),
    ('Nurse Demo',     'nurse@safecare.test',     'NURSE',          'ACTIVE',  NULL,       NULL),
    ('Patient Demo A', 'patient1@safecare.test',  'PATIENT',        'ACTIVE',  NULL,       NULL),
    ('Patient Demo B', 'patient2@safecare.test',  'PATIENT',        'ACTIVE',  NULL,       NULL),
    ('Safety Demo',    'safety@safecare.test',    'SAFETY_OFFICER', 'ACTIVE',  NULL,       NULL),
    ('Astronaut Demo', 'astronaut@safecare.test', 'ASTRONAUT',      'ACTIVE',  NULL,       NULL)
) AS v(full_name, email, role, status, licence_number, specialisation);

-- The new doctor has two approvals out of three, so must not be able to log in
INSERT INTO approval_requests (type, requester_id)
SELECT 'ACCOUNT', id FROM users WHERE email = 'newdoctor@safecare.test';

INSERT INTO approval_votes (request_id, admin_id, decision)
SELECT r.id, a.id, 'APPROVE'
FROM approval_requests r
JOIN users a ON a.email IN ('admin1@safecare.test', 'admin2@safecare.test')
WHERE r.type = 'ACCOUNT';

-- Patient A is connected to the doctor and nurse; Patient B is connected to nobody
INSERT INTO connections (patient_id, doctor_id, nurse_id, status, decided_at)
SELECT p.id, d.id, n.id, 'ACCEPTED', now()
FROM users p, users d, users n
WHERE p.email = 'patient1@safecare.test'
  AND d.email = 'doctor@safecare.test'
  AND n.email = 'nurse@safecare.test';

INSERT INTO medical_records (patient_id, doctor_id, title, details, restricted)
SELECT p.id, d.id, r.title, r.details, r.restricted
FROM users p, users d,
     (VALUES ('Routine check-up', 'Demo text for a normal record.', FALSE),
             ('Specialist note',  'Demo text for a restricted record.', TRUE)
     ) AS r(title, details, restricted)
WHERE p.email = 'patient1@safecare.test'
  AND d.email = 'doctor@safecare.test';

-- Expected: doctor 31 mSv RED (the old reading is ignored), nurse 22 AMBER, astronaut 410 AMBER
INSERT INTO dose_readings (person_id, amount_msv, reading_date, note)
SELECT u.id, d.amount, current_date - d.days_ago, d.note
FROM (VALUES
    ('doctor@safecare.test',    18.0,   30, 'Demo reading'),
    ('doctor@safecare.test',    13.0,   90, 'Demo reading'),
    ('doctor@safecare.test',    15.0,  500, 'Older than 12 months, must not count'),
    ('nurse@safecare.test',     22.0,   60, 'Demo reading'),
    ('astronaut@safecare.test', 250.0, 1500, 'Demo mission 1'),
    ('astronaut@safecare.test', 160.0,  200, 'Demo mission 2')
) AS d(email, amount, days_ago, note)
JOIN users u ON u.email = d.email;