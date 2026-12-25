# SafeCare Space Database

This directory holds the shared PostgreSQL database schema for **SafeCare Space**.

## Shared Tables

| Table | Primary Phase | Purpose |
|---|---|---|
| `users` | Phase 1 | Stores user identity, role, BCrypt password hash, account status, and doctor certificate reference. |
| `approval_requests` | Phase 2 / Phase 4 | Tracks registration and restricted-access approval requests, including expiry timestamps. |
| `approval_votes` | Phase 2 | Stores individual administrator votes (one vote per admin per request, rejection reason, timestamp). |
| `connections` | Phase 3 | Stores patient–doctor relationship status and assigned nurse. |
| `medical_records` | Phase 4 | Stores patient medical records with `NORMAL` or `RESTRICTED` classification. |
| `dose_readings` | Phase 5 | Stores individual radiation exposure readings (`amount_msv > 0`, `reading_date`, optional `note`). Totals and colour status are computed dynamically by the backend. |
| `audit_log` | Phase 6 | Append-only activity and security event log. |

## Rules for Team Members

1. Do not modify `schema.sql` without coordinating with the team lead and notifying all module owners.
2. Never store plaintext passwords, real patient data, or database credentials in this directory.
3. Configure database credentials exclusively via environment variables (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`).

## Applying the Schema (Local PostgreSQL)

```bash
psql -U <db_username> -d safecare_space -f database/schema.sql
```
