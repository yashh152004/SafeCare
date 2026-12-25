# SafeCare Space — Team Collaboration & Phase Ownership

This document defines module ownership boundaries and collaboration rules so each team member can implement their assigned phase independently without causing merge conflicts or duplicating shared code.

---

## 1. Team Collaboration Rules

1. **Each team member works inside their assigned feature folder.**
2. **Shared components and layouts are maintained centrally.**
3. **Do not modify the root router (`frontend/src/app/router.tsx`) without coordinating with the team lead.**
4. **Do not create duplicate user or role types.** Always import `User`, `UserRole`, `AccountStatus`, `ApprovalStatus`, `ConnectionStatus`, `MedicalRecord`, `RadiationReading`, `RadiationSummary`, and `AuditEvent` from `frontend/src/types`.
5. **Do not change the shared database schema (`database/schema.sql`) without team coordination.**
6. **Every feature must expose a clean entry point through its `index.ts` where appropriate.**
7. **Each module must integrate through the shared routing and layout system.**
8. **Backend APIs must follow the shared API contract (`docs/API_CONTRACTS.md`).**
9. **Each member should work on a separate Git branch and submit a pull request.**
10. **Do not overwrite another member's work.**

---

## 2. Phase Ownership Matrix

| Phase | Module Scope | Frontend Folders | Backend Packages | Primary Database Tables |
|---|---|---|---|---|
| **Phase 1** | Project Foundation & Authentication (Registration, Login, JWT, Role Guards) | `frontend/src/features/authentication/`, `frontend/src/services/auth/`, `frontend/src/context/` | `com.safecarespace.config`, `common`, `security`, `auth` | `users` |
| **Phase 2** | Three-Level Admin Approval (Pending Queue, Voting Rules, Approval History) | `frontend/src/features/approvals/`, `frontend/src/dashboards/admin/` | `com.safecarespace.approval` | `approval_requests`, `approval_votes`, `users` |
| **Phase 3** | Patient–Doctor Connections & Nurse Assignment | `frontend/src/features/patient-doctor-connections/` | `com.safecarespace.connection` | `connections` |
| **Phase 4** | Medical Records & Time-Limited Restricted Access | `frontend/src/features/medical-records/` | `com.safecarespace.medicalrecord` | `medical_records`, `approval_requests` |
| **Phase 5** | Radiation Safety Tracking (Staff 12-month & Astronaut Career) | `frontend/src/features/radiation-safety/`, `frontend/src/dashboards/safety-officer/`, `frontend/src/dashboards/astronaut/` | `com.safecarespace.radiation` | `dose_readings` |
| **Phase 6** | Certificate Information Check & Activity History / Security Alerts | `frontend/src/features/certificate-verification/`, `frontend/src/features/activity-history/` | `com.safecarespace.certificate`, `com.safecarespace.audit` | `users` (`certificate_ref`), `audit_log` |

---

## 3. Standard Feature Module Structure

Each frontend feature folder follows the same internal layout:

```text
frontend/src/features/<feature-name>/
├── components/   # Feature-specific UI components
├── pages/        # Route-level pages exported via index.ts
├── services/     # API service functions using shared '@/services/api'
├── hooks/        # Feature-specific custom hooks
├── types/        # Feature-local payloads/view types (never duplicate '@/types')
└── index.ts      # Clean public barrel entry point
```

---

## 4. Recommended Git Workflow

1. Pull the latest integration branch (`main` or team `develop` branch).
2. Create a phase-specific branch:
   ```bash
   git checkout -b feature/phase-<n>-<short-module-name>
   ```
3. Implement your module within your assigned frontend feature folder and backend package.
4. Run frontend typecheck and build (`npm run typecheck && npm run build`) and backend tests (`mvn test`) before pushing.
5. Open a Pull Request for review by the team lead before merging.
