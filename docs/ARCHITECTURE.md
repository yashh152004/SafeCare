# SafeCare Space — System Architecture

## 1. High-Level Architecture

SafeCare Space is structured as a clean monorepo separating the React frontend, Spring Boot backend, shared PostgreSQL database schema, and team documentation.

```mermaid
flowchart TD
    U[Users] --> FE[React + Vite + TypeScript Frontend]
    FE -->|REST API via shared Axios client| BE[Java 21 + Spring Boot Backend]
    FE -->|Phase 6: Browser OCR| OCR[Tesseract.js]
    BE --> SEC[Spring Security + JWT + BCrypt]
    SEC --> DB[(PostgreSQL)]
    BE --> AUDIT[Append-Only Activity History]
    AUDIT --> DB
```

**Core Boundary Rules:**
- The frontend never communicates directly with PostgreSQL.
- The backend is the sole authority for authentication, role authorisation, relationship validation, restricted-record expiry checks, dynamic radiation calculation, and audit recording.
- Frontend route guards (`ProtectedRoute`, `RoleBasedRoute`) provide clean navigation UX only and must never be treated as the security boundary.

---

## 2. Frontend Architecture (`frontend/src/`)

| Layer | Directory | Responsibility |
|---|---|---|
| **Application Shell** | `src/app/` | Root `App.tsx`, central `router.tsx`, `providers/AppProviders.tsx`, and public/system pages. |
| **Layouts** | `src/layouts/` | `PublicLayout`, `AuthLayout`, and a single reusable `DashboardLayout` with role-driven `Sidebar`, `TopBar`, and breadcrumbs. |
| **Dashboards** | `src/dashboards/` | Six role-specific entry pages (`admin`, `patient`, `doctor`, `nurse`, `safety-officer`, `astronaut`) plus per-role `navigation.ts` registered in `navigationRegistry.ts`. |
| **Features** | `src/features/` | Seven independent phase-wise feature modules (`authentication`, `approvals`, `patient-doctor-connections`, `medical-records`, `radiation-safety`, `certificate-verification`, `activity-history`). |
| **Shared Components** | `src/components/` | Reusable `common/`, `navigation/`, `forms/`, `feedback/`, and `tables/` primitives. |
| **Services** | `src/services/` | Central Axios client (`services/api/apiClient.ts`) configured by `VITE_API_BASE_URL`, plus shared `services/auth/authService.ts`. |
| **State & Types** | `src/context/`, `src/hooks/`, `src/types/`, `src/constants/` | Central `AuthContext`, shared domain contracts (`User`, `UserRole`, `MedicalRecord`, `RadiationSummary`, `AuditEvent`, etc.), and route/role constants. |
| **Design System** | `src/styles/` | Design tokens in `variables.css`, theme mappings in `themes.css`, and global base/primitive styles in `globals.css`. |

### Reusable Navigation & Role Model
- `DashboardLayout` renders a single `Sidebar` component configured dynamically from `getNavigationForRole(user.role)`.
- `UserRole` maps 1-to-1 to the six workspaces (`ADMIN`, `PATIENT`, `DOCTOR`, `NURSE`, `SAFETY_OFFICER`, `ASTRONAUT`). The three independent administrator accounts (`Admin 1`, `Admin 2`, `Admin 3`) share the `ADMIN` role and dashboard and are distinguished by their account ID and `adminSlot` (`1 | 2 | 3`) for three-level approval voting in Phase 2.

---

## 3. Backend Package Structure (`backend/src/main/java/com/safecarespace/`)

| Package | Phase | Responsibility |
|---|---|---|
| `config` | Phase 1 | CORS, JSON serialization, web and application configuration. |
| `common` | Phase 1 | Shared enums, base response/error DTOs, and global exception handling. |
| `security` | Phase 1 | Spring Security filter chain, JWT validation, BCrypt password encoder, and role checks. |
| `auth` | Phase 1 | Registration, login, and `/auth/me` session verification. |
| `approval` | Phase 2 | Three-admin approval workflow, individual vote recording, and rejection-reason enforcement. |
| `connection` | Phase 3 | Doctor directory search, patient–doctor requests, and single-nurse assignment per patient. |
| `medicalrecord` | Phase 4 | Normal/restricted record CRUD, relationship enforcement, and per-request expiry checks. |
| `radiation` | Phase 5 | `dose_readings` persistence and dynamic 12-month / career total and `GREEN`/`AMBER`/`RED` calculation. |
| `certificate` | Phase 6 | Secure doctor certificate upload storage and admin-only retrieval. |
| `audit` | Phase 6 | Append-only activity logging and rule-based failed-login / unusual record-access alerts. |

---

## 4. Shared Database Schema (`database/schema.sql`)

All backend packages share one PostgreSQL schema with seven core tables:
`users`, `approval_requests`, `approval_votes`, `connections`, `medical_records`, `dose_readings`, and `audit_log`.
