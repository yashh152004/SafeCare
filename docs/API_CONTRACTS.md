# SafeCare Space — API Contracts (Phase 1 Placeholder Reference)

All frontend modules communicate with the Spring Boot backend through the shared Axios client (`frontend/src/services/api/apiClient.ts`) using `VITE_API_BASE_URL` (default `http://localhost:8080/api`).

> **Phase 1 Notice:** No endpoints below are implemented yet. This document defines the planned endpoint paths, role permissions, and core responsibilities so frontend and backend developers stay aligned across Phases 1–6.

---

## Phase 1A — Authentication & Self-Service Profile (`com.safecarespace.auth`, `com.safecarespace.user`) — Implemented

| Method | Path | Permitted Role(s) | Responsibility |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a new non-admin user (`PATIENT`, `DOCTOR`, `SAFETY_OFFICER`) via `multipart/form-data` (or JSON for non-doctors). Validates common & role-specific fields, stores doctor JPG/JPEG/PNG certificates privately, hashes password with BCrypt, and sets `account_status = PENDING_APPROVAL`. Returns `201 Created` without starting a session. |
| `POST` | `/api/auth/login` | Public | Verify email & BCrypt password (`401` generic error on mismatch), check `account_status` (`403` for `PENDING_APPROVAL`, `REJECTED`, `SUSPENDED`), issue signed HS256 JWT in `HttpOnly` cookie (`SAFECARE_AUTH`) + `XSRF-TOKEN` cookie, and return safe `UserProfileResponse`. |
| `POST` | `/api/auth/logout` | Public / Authenticated | Revoke the active JWT `jti` immediately and clear the `SAFECARE_AUTH` cookie. |
| `GET` | `/api/auth/me` | Authenticated | Return current server-verified safe user profile (`UserProfileResponse`, never returns `passwordHash` or `certificateReference`). |
| `GET` | `/api/users/me` | Authenticated | Retrieve the authenticated user's own safe profile. |
| `PUT` | `/api/users/me` | Authenticated (CSRF protected) | Update permitted self-service profile fields; strictly blocks modification of `role`, `accountStatus`, `email`, `passwordHash`, and `certificateReference`. |
| `PUT` | `/api/users/me/password` | Authenticated (CSRF protected) | Verify current password via BCrypt, validate new strong password & confirmation, and update BCrypt hash. |

---

## Phase 2 — Three-Level Admin Approval (`com.safecarespace.approval`)

| Method | Path | Permitted Role(s) | Responsibility |
|---|---|---|---|
| `GET` | `/approvals/pending` | `ADMIN` | List pending registration and restricted-access approval requests with current vote progress (`x / 3`). |
| `GET` | `/approvals/history` | `ADMIN` | List completed (`APPROVED`, `REJECTED`, `EXPIRED`) approval requests with administrator identities, timestamps, and rejection reasons. |
| `POST` | `/approvals/{requestId}/vote` | `ADMIN` | Record one administrator vote (`APPROVED` or `REJECTED`). Backend enforces: one vote per admin per request, no self-voting, mandatory reason on rejection, one rejection blocks activation, and three approvals activate the account or grant restricted access. |

---

## Phase 3 — Patient–Doctor Connections (`com.safecarespace.connection`)

| Method | Path | Permitted Role(s) | Responsibility |
|---|---|---|---|
| `GET` | `/connections/doctors?query=` | `PATIENT` | Search approved (`ACTIVE`) doctors by name or specialisation. No email or phone is returned. |
| `POST` | `/connections/requests` | `PATIENT` | Send a connection request to a doctor. |
| `GET` | `/connections/me` | `PATIENT`, `DOCTOR` | List the signed-in user's own connections. |
| `PATCH` | `/connections/{id}/decision` | `DOCTOR` | Accept with a future `appointmentAt` (Indian time), or reject. |
| `PATCH` | `/connections/{id}/appointment` | `DOCTOR` | Change the appointment of an accepted patient. |
| `PATCH` | `/connections/{id}/end` | `PATIENT`, `DOCTOR` | End a connection with a reason. This cancels the appointment. |

---

## Phase 4 — Medical Records & Restricted Access (`com.safecarespace.medicalrecord`)

| Method | Path | Permitted Role(s) | Responsibility |
|---|---|---|---|
| `GET` | `/medical-records` | `PATIENT`, `DOCTOR` | List own records (patient) or records of connected patients (doctor). The title of a restricted record is empty until access is open. |
| `GET` | `/medical-records/patients` | `DOCTOR` | List connected patients for the "add record" form. |
| `GET` | `/medical-records/{id}` | `PATIENT`, `DOCTOR` | Open one record with its details and file list. Checks the connection and the expiry time every time, and logs the view. |
| `POST` | `/medical-records` | `DOCTOR` | Add a normal or restricted record for a connected patient. |
| `PUT` | `/medical-records/{id}` | `DOCTOR` | Change a record. Only its author can. |
| `POST` | `/medical-records/{id}/files` | `DOCTOR` | Add a PDF, JPG or PNG (5 MB each, 5 per record). Only the author can. |
| `GET` | `/medical-records/{id}/files/{fileId}` | `PATIENT`, `DOCTOR` | Download a file, with the same checks as opening the record. |
| `POST` | `/medical-records/{id}/access-requests` | `DOCTOR` | Ask to open a restricted record, with a reason. |
| `GET` | `/admin/approvals/access-requests` | `ADMIN` | List access requests. Vote with `POST /admin/approvals/{id}/vote`. Three approvals open the record for 24 hours. |

---

## Phase 5 — Radiation Safety (`com.safecarespace.radiation`)

| Method | Path | Permitted Role(s) | Responsibility |
|---|---|---|---|
| `POST` | `/doses` | `SAFETY_OFFICER` | Save a validated radiation reading (`amount_msv > 0`, `reading_date`, optional `note`) to `dose_readings` and log the entry. |
| `GET` | `/doses/summary` | `SAFETY_OFFICER` | Dynamically calculate and return cumulative exposure totals and demonstration `GREEN` / `AMBER` / `RED` status for all tracked hospital staff (last 12 months: `20/30 mSv`). |
| `GET` | `/doses/me` | Authenticated | Dynamically calculate and return the authenticated user's own readings, cumulative total, and colour status. Never exposes other users' readings. |

---

## Phase 6 — Certificate Check & Activity History (`com.safecarespace.certificate`, `com.safecarespace.audit`)

| Method | Path | Permitted Role(s) | Responsibility |
|---|---|---|---|
| `GET` | `/certificates/pending` | `ADMIN` | List pending doctor registrations with uploaded certificate metadata. |
| `GET` | `/certificates/{doctorUserId}` | `ADMIN` | Stream/return the doctor's uploaded JPG/PNG certificate securely for browser-side Tesseract.js extraction and regex masking. |
| `GET` | `/audit/events` | `ADMIN` | Read-only listing of append-only `audit_log` events. |
| `GET` | `/audit/alerts` | `ADMIN` | Return active rule-based security alerts (5 failed login attempts on one account; 10+ medical record opens by one person within 10 minutes). |

---

## Standard Error Response Contract

```json
{
  "status": 403,
  "code": "ACCESS_DENIED",
  "message": "Human-readable explanation without leaking sensitive internals",
  "timestamp": "2026-01-01T00:00:00Z"
}
```
