# SafeCare Space Database — Phase 1A Configuration

This directory holds the shared PostgreSQL database files for **SafeCare Space**. The database is hosted on Neon.

| File | Purpose |
|---|---|
| `schema.sql` | Creates all seven tables |
| `seed.sql` | Adds made-up people and data for testing |
| `changes/` | Numbered files for changes made after the first setup |

## Phase 1A Schema (`schema.sql`)

Phase 1A defines the `users` table with `UUID` primary keys:

| Column | Type | Notes |
|---|---|---|
| `users` | Phase 1 | Stores user identity, role, BCrypt password hash, account status, and the doctor's licence number and certificate image. |
| `approval_requests` | Phase 2 / Phase 4 | Tracks `ACCOUNT` and `SPECIAL_ACCESS` approval requests, including when special access expires. |
| `approval_votes` | Phase 2 | Stores individual administrator votes (one vote per admin per request, rejection reason, timestamp). |
| `connections` | Phase 3 | Stores patient–doctor request status, appointment date and time, and who ended the connection and why. |
| `medical_records` | Phase 4 | Stores patient medical records. `restricted` is `false` for normal records and `true` for restricted ones. |
| `medical_record_files` | Phase 4 | PDF, JPG and PNG files attached to a record, up to 5 MB each. |
| `dose_readings` | Phase 5 | Stores individual radiation exposure readings (`amount_msv > 0`, `reading_date`, optional `note`). Totals and colour status are computed dynamically by the backend. |
| `audit_log` | Phase 6 | Append-only activity and security event log. The database blocks edits and deletes. |

## Integration Note for Phases 2–6

1. Do not modify `schema.sql` without telling the whole team. Changes go through a pull request.
2. Never store plaintext passwords, real patient data or database credentials in this directory. The only exception is the shared demo password in `seed.sql`, which must be changed before the site goes online.
3. Set database credentials only through environment variables: `DB_URL`, `DB_USERNAME` and `DB_PASSWORD`.
4. Test on your own Neon branch. Change `production` only after the team agrees.
5. Never run `schema.sql` or `seed.sql` again on a database that already has the tables.

## Using the Database (Neon)

The tables and sample data are already on `production` and on every team member's branch, so nothing needs to be applied.

1. Open the SafeCare Space project in Neon and choose your own branch at the top left.
2. Open **SQL Editor** and run:

```sql
SELECT COUNT(*) FROM users;
```

The result should be 8, unless you have added or removed people on your branch.

## Changing the Database

1. Save the SQL in a numbered file, such as `database/changes/001_add_phone_to_users.sql`.
2. Run it on your own branch and test.
3. Make the same change in `schema.sql`.
4. Open a pull request and wait for approval.
5. After merging, create a backup branch from `production` in Neon, then run the file once on `production`.
6. Tell the team, so everyone can run the same file on their own branch.
