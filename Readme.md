# SafeCare Space

### Secure Healthcare and Radiation Safety Management Platform

**SafeCare Space** is a secure web application designed to verify hospital and mission users, protect confidential medical records, manage patient–doctor care relationships, and track occupational radiation exposure.

The platform uses a **three-administrator approval mechanism** so that no newly registered user can access the application until all three authorised administrators (`Admin 1`, `Admin 2`, and `Admin 3`) approve their account.

> **Current Stage — Phase 1: Project Foundation & Website Structure**
> This repository contains the monorepo architecture, runnable React + Vite + TypeScript frontend shell, reusable layouts, role-based dashboard placeholders, phase-wise feature folders, shared types, shared Axios API client, backend package skeleton, shared SQL schema, and collaboration documentation. Feature business logic and backend APIs will be implemented phase by phase.

---

## Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | React, Vite, TypeScript, React Router, CSS design tokens (`variables.css`), Axios |
| **Backend (Structure)** | Java 21, Spring Boot, Spring Security, Spring Data JPA |
| **Database** | PostgreSQL (`database/schema.sql`) |
| **Browser OCR (Phase 6)** | Tesseract.js + Regex masking (client-side assistance tool) |

---

## Project Structure

```text
SafeCare-Space/
├── frontend/                  # React + Vite + TypeScript web application
│   ├── public/
│   ├── src/
│   │   ├── app/               # App root, central router, providers, public pages
│   │   ├── assets/            # images/, icons/, fonts/
│   │   ├── components/        # common/, navigation/, forms/, feedback/, tables/
│   │   ├── layouts/           # PublicLayout, AuthLayout, DashboardLayout + components/
│   │   ├── features/          # Phase-wise feature modules (7 independent folders)
│   │   ├── dashboards/        # 6 role dashboards + reusable role navigation registry
│   │   ├── services/          # Shared Axios apiClient + authService placeholder
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── types/             # Central shared domain types (do not duplicate)
│   │   ├── constants/         # Central route & role metadata constants
│   │   ├── utils/
│   │   ├── styles/            # variables.css, themes.css, globals.css
│   │   └── main.tsx
│   ├── .env.example
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── backend/                   # Java 21 + Spring Boot package skeleton
│   ├── src/main/java/com/safecarespace/
│   │   ├── config/  common/  security/  auth/  approval/
│   │   ├── connection/  medicalrecord/  radiation/  certificate/  audit/
│   └── pom.xml
├── database/
│   ├── schema.sql             # Shared 7-table PostgreSQL foundation schema
│   └── README.md
├── docs/
│   ├── PROJECT_OVERVIEW.md
│   ├── ARCHITECTURE.md
│   ├── PHASE_OWNERSHIP.md
│   └── API_CONTRACTS.md
├── .gitignore
└── README.md
```

---

## Folder-by-Folder Guide (What Each Folder Does for the Website & Which Phase Owns It)

### 1. Root Folders

| Folder | What It Does for the Website | Phase Relevance |
|---|---|---|
| `frontend/` | The entire React + Vite + TypeScript web UI that users interact with in the browser (layouts, pages, routing, styles, API client). | **Phase 1** (foundation) & **Phases 1–6** (feature implementation) |
| `backend/` | Java 21 + Spring Boot REST API server that handles authentication, role enforcement, business rules, and PostgreSQL persistence. | **Phase 1** (skeleton + auth) & **Phases 2–6** (module APIs) |
| `database/` | Holds the single shared PostgreSQL schema (`schema.sql`) and database setup guide for all 7 tables used across the platform. | **Shared across Phases 1–6** (coordinated with team lead) |
| `docs/` | Central project overview, architecture reference, phase ownership rules, and REST API contracts for the whole team. | **Shared across Phases 1–6** |

---

### 2. Frontend Core & Shared Folders (`frontend/src/`)

| Folder | What It Does for the Website | Phase Relevance |
|---|---|---|
| `frontend/public/` | Static public files served directly by Vite (e.g., `favicon.svg`). | **Phase 1** (Shared) |
| `frontend/src/app/` | Application entry root (`App.tsx`), central route map (`router.tsx`), global React providers (`providers/`), and public/system pages (`LandingPage`, `UnauthorizedPage`, `NotFoundPage`). | **Phase 1** (Maintained centrally by team lead) |
| `frontend/src/assets/` | Static media assets used across the website: `images/`, `icons/`, and `fonts/`. | **Shared across Phases 1–6** |
| `frontend/src/styles/` | Global visual design system: `variables.css` (navy/white/light-blue palette, typography, spacing, radii, shadows), `themes.css`, and `globals.css`. | **Phase 1** (Shared UI foundation) |
| `frontend/src/layouts/` | Reusable page shells for the entire site: `PublicLayout` (landing page), `AuthLayout` (login & register), and `DashboardLayout` (shared sidebar, top bar, breadcrumbs, profile menu, notifications, logout placeholder in `layouts/components/`). | **Phase 1** (Shared across all phases) |
| `frontend/src/components/common/` | Reusable UI building blocks (`Button`, `Card`, `Badge`, `Modal`, `PageHeader`, `PlaceholderSection`, inline SVG `Icons`) used across every page. | **Phase 1** (Shared across all phases) |
| `frontend/src/components/navigation/` | Navigation and route-guard primitives: `ProtectedRoute`, `RoleBasedRoute`, and `Breadcrumbs`. Keeps role checking separate from individual pages. | **Phase 1** (Shared routing layer) |
| `frontend/src/components/forms/` | Reusable form controls (`FormField`, `Input`, `Select`) ensuring consistent inputs and validation display on every form. | **Phase 1** (Shared across all phases) |
| `frontend/src/components/feedback/` | User feedback primitives (`Alert`, `EmptyState`, `LoadingSpinner`) for notices, warnings, and loading states. | **Phase 1** (Shared across all phases) |
| `frontend/src/components/tables/` | Reusable data table wrapper (`DataTablePlaceholder`) used for queues, directories, medical record lists, dose logs, and audit tables. | **Phase 1** (Shared across all phases) |
| `frontend/src/services/api/` | Single shared Axios HTTP client (`apiClient.ts`) configured via `VITE_API_BASE_URL` with request/response interceptor hooks for JWT & error handling. | **Phase 1** (Used by all feature services in Phases 1–6) |
| `frontend/src/services/auth/` | Shared authentication API integration point (`authService.ts`) for login, registration, session verification (`/auth/me`), and logout. | **Phase 1** (Authentication) |
| `frontend/src/context/` | Global React context (`AuthContext.tsx`) holding active user session state (and the temporary Phase 1 dev layout preview switcher). | **Phase 1** (Authentication & session) |
| `frontend/src/hooks/` | Shared custom React hooks (e.g., `useAuth`) consumed by layouts, route guards, and feature pages. | **Phase 1** (Shared) |
| `frontend/src/types/` | Single source of truth for shared domain TypeScript contracts (`User`, `UserRole`, `AccountStatus`, `ApprovalStatus`, `ConnectionStatus`, `MedicalRecord`, `RadiationReading`, `RadiationSummary`, `AuditEvent`). Never duplicate these in feature folders. | **Phase 1** (Shared across Phases 1–6) |
| `frontend/src/constants/` | Central route path constants (`routes.ts`) and role descriptions / demonstration radiation threshold references (`roles.ts`). | **Phase 1** (Shared across Phases 1–6) |
| `frontend/src/utils/` | Small shared helper functions (e.g., `classNames`, dev preview environment flag helper). | **Phase 1** (Shared) |

---

### 3. Role-Based Dashboard Folders (`frontend/src/dashboards/`)

Each role folder contains its dashboard entry page (`*DashboardPage.tsx`) and its own sidebar navigation config (`navigation.ts`), combined in `dashboards/navigationRegistry.ts` so `DashboardLayout` renders one reusable sidebar for all roles.

| Folder | Website Routes Served | What It Does for the Website | Primary Phases Populating It |
|---|---|---|---|
| `dashboards/admin/` | `/admin/dashboard` | Entry workspace & sidebar nav for Admin 1, Admin 2, and Admin 3 (approval queue overview, certificate checks, security alerts). | **Phase 1** (shell), **Phase 2** (approvals), **Phase 6** (certificates & audit) |
| `dashboards/patient/` | `/patient/dashboard` | Entry workspace & sidebar nav for Patients (doctor connections & personal medical records overview). | **Phase 1** (shell), **Phase 3** (connections), **Phase 4** (records) |
| `dashboards/doctor/` | `/doctor/dashboard` | Entry workspace & sidebar nav for Doctors (incoming patient requests, nurse assignment, clinical records). | **Phase 1** (shell), **Phase 3** (patients/nurses), **Phase 4** (records) |
| `dashboards/nurse/` | `/nurse/dashboard` | Entry workspace & sidebar nav for Nurses (assigned patients & read-only normal medical records). | **Phase 1** (shell), **Phase 3** (assigned patients), **Phase 4** (normal records) |
| `dashboards/safety-officer/` | `/safety-officer/dashboard` | Entry workspace & sidebar nav for Safety Officers (recording radiation readings & viewing organisation exposure summaries). | **Phase 1** (shell), **Phase 5** (radiation safety) |
| `dashboards/astronaut/` | `/astronaut/dashboard` | Entry workspace & sidebar nav for Astronauts (viewing personal mission readings, career total & colour status). | **Phase 1** (shell), **Phase 5** (radiation safety) |

---

### 4. Phase-Wise Feature Folders (`frontend/src/features/`)

Each feature folder is self-contained (`components/`, `pages/`, `services/`, `hooks/`, `types/`, `index.ts`) so each team member works inside their assigned folder independently.

| Phase | Frontend Feature Folder | Website Pages & Routes Owned | What It Does for the Website |
|---|---|---|---|
| **Phase 1** | `features/authentication/` | `/login`, `/register` | User login screen, multi-role registration form (with doctor licence & certificate upload field), and authentication integration hooks. |
| **Phase 2** | `features/approvals/` | `/admin/approvals`, `/admin/approval-history` | Three-level administrator approval workflow: pending registration & restricted-access queue, per-admin voting with mandatory rejection reason, and approval history log. |
| **Phase 3** | `features/patient-doctor-connections/` | `/patient/doctors`, `/patient/connections`, `/doctor/patients`, `/nurse/assigned-patients` | Doctor directory search, patient connection requests, doctor accept/reject management, single-nurse assignment per patient, and nurse assigned-patient roster. |
| **Phase 4** | `features/medical-records/` | `/patient/records`, `/doctor/records`, `/nurse/records` | Role-scoped medical record lists, record details, doctor add-record workflow (`NORMAL`/`RESTRICTED`), and time-limited restricted-access requests & approvals. |
| **Phase 5** | `features/radiation-safety/` | `/safety-officer/radiation`, `/safety-officer/exposure-summary`, `/astronaut/my-radiation` | Safety Officer dose reading entry (`POST /doses`), dynamic exposure summary with `GREEN`/`AMBER`/`RED` demonstration status (`GET /doses/summary`), and personal/astronaut radiation history (`GET /doses/me`). |
| **Phase 6** | `features/certificate-verification/` | `/admin/certificates` | Doctor certificate review queue, browser-side Tesseract.js OCR extraction, regex masking of phone/email/Aadhaar, and `MATCH`/`MISMATCH` name & licence comparison to assist admins. |
| **Phase 6** | `features/activity-history/` | `/admin/activity-history` | Append-only platform activity log viewer and predefined rule-based security alerts (5 failed logins; 10+ record opens within 10 minutes). |

---

### 5. Backend Package Folders (`backend/src/main/java/com/safecarespace/`)

| Phase | Backend Package | Database Table(s) | What It Does for the Website |
|---|---|---|---|
| **Phase 1** | `config/` | — | Spring Boot CORS, web, and application configuration connecting the frontend to the backend API. |
| **Phase 1** | `common/` | — | Shared enums, standard API error responses, and global exception handling. |
| **Phase 1** | `security/` | `users` | Spring Security filter chain, JWT generation/validation, BCrypt password hashing, and server-side role enforcement. |
| **Phase 1** | `auth/` | `users` | Registration (`/auth/register`), login (`/auth/login`), and verified session lookup (`/auth/me`). |
| **Phase 2** | `approval/` | `approval_requests`, `approval_votes`, `users` | Enforces 3 independent admin votes, blocks self-voting, requires rejection reasons, and activates accounts or special access. |
| **Phase 3** | `connection/` | `connections` | Serves approved doctor search, manages patient–doctor requests/decisions, and assigns one nurse per patient. |
| **Phase 4** | `medicalrecord/` | `medical_records`, `approval_requests` | Enforces patient ownership, doctor–patient authorisation, nurse restriction blocking, and per-request expiry validation on restricted records. |
| **Phase 5** | `radiation/` | `dose_readings` | Stores validated positive dose readings and dynamically computes 12-month (staff) and career (astronaut) totals and `GREEN`/`AMBER`/`RED` statuses. |
| **Phase 6** | `certificate/` | `users` (`certificate_ref`) | Stores uploaded doctor JPG/PNG certificates securely and serves them only to authorised administrators. |
| **Phase 6** | `audit/` | `audit_log` | Writes append-only security/activity events and evaluates failed-login and unusual record-access alert rules. |

---

## Running the Frontend Locally

### Prerequisites
- Node.js 20+ and npm 10+

### Setup & Start

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Useful scripts inside `frontend/`:
- `npm run dev` — Start Vite development server
- `npm run typecheck` — Run TypeScript type check (`tsc --noEmit`)
- `npm run build` — Build production bundle
- `npm run preview` — Preview the built frontend

> **Phase 1 Layout Preview:** Because backend authentication is not connected in Phase 1, the Landing and Login placeholder pages include a clearly labelled **Development Layout Preview** switcher (`VITE_ENABLE_DEV_ROLE_PREVIEW=true`) so team members can inspect all six role dashboards and feature routes immediately.

---

## Backend Skeleton Notes

The `backend/` folder contains the Maven `pom.xml`, `application.properties` environment-variable placeholders, `SafeCareSpaceApplication.java`, and module packages ready for Phases 1–6. Never commit real database credentials or secrets.

---

## Documentation & Team Guides

- [Project Overview](docs/PROJECT_OVERVIEW.md) — Platform scope, capabilities, and user roles
- [Architecture](docs/ARCHITECTURE.md) — Frontend/backend architecture and shared boundaries
- [Phase Ownership](docs/PHASE_OWNERSHIP.md) — Team collaboration rules and module ownership matrix
- [API Contracts](docs/API_CONTRACTS.md) — Planned REST endpoints and responsibilities for Phases 1–6
- [Database Guide](database/README.md) — Shared PostgreSQL tables and schema coordination rules

---

## Project Disclaimer

SafeCare Space is an academic and software development project intended for demonstration and learning purposes. Use only fictional patient, doctor, certificate, and radiation data. Demonstration radiation thresholds (`20/30 mSv` hospital staff 12-month; `400/600 mSv` astronaut career) must never be used for real-world clinical duty or space mission clearance decisions, and browser OCR checking is an assistance tool rather than official medical verification.
