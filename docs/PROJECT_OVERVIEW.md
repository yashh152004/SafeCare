# SafeCare Space — Project Overview

## 1. Purpose

**SafeCare Space** is a **Secure Healthcare and Radiation Safety Management Platform** designed to verify hospital and mission users, protect confidential medical records, manage patient–doctor care relationships, and track occupational radiation exposure within a single centralised web application.

No newly registered account can access the platform until all three independent authorised administrators approve the registration.

## 2. Core Platform Capabilities

1. **Three-Level Registration Approval & Role-Based Access**: Independent approval from Admin 1, Admin 2, and Admin 3 before account activation; JWT authentication with BCrypt password hashing.
2. **Patient–Doctor Connections & Appointments**: Patients search approved doctors and request connections; doctors accept with an appointment date and time, or reject.
3. **Medical Records & Restricted Access**: Role-based and relationship-based medical record access, with time-limited restricted-record permissions checked on every backend request.
4. **Radiation Exposure Tracking**: Dynamic cumulative exposure totals and demonstration `GREEN`, `AMBER`, and `RED` colour statuses for hospital staff (12-month rolling window).
5. **Certificate Information Check**: Browser-based OCR (Tesseract.js) and regex masking to assist administrators during doctor registration review (assistance tool only, not official medical council verification).
6. **Activity History & Security Alerts**: Append-only activity log with predefined rule-based security alerts (5 failed login attempts; 10+ medical record opens within 10 minutes).

## 3. User Roles

| Role | Dashboard Route | Primary Responsibilities |
|---|---|---|
| **Administrator** (`Admin 1`, `Admin 2`, `Admin 3`) | `/admin/dashboard` | Review registration and restricted-access requests, assist with doctor certificate consistency checks, and monitor activity history and security alerts. |
| **Patient** | `/patient/dashboard` | Search approved doctors, submit connection requests, view connected doctors, and view personal medical records. |
| **Doctor** | `/doctor/dashboard` | Accept or reject patient connection requests, set appointments, create and view authorised medical records, and request time-limited restricted access. |
| **Safety Officer** | `/safety-officer/dashboard` | Enter validated radiation exposure readings and view everyone's dynamically computed cumulative exposure and colour status. |

## 4. Demonstration & Compliance Notice

- Use only fictional patients, doctors, certificates, and radiation readings during development and demonstrations.
- Radiation thresholds (`20/30 mSv` over 12 months for hospital staff) are project demonstration values only and must not be used for real-world clinical duty decisions.
- Real-world hospital compliance must follow applicable AERB rules.
- Certificate OCR comparison, regex masking, and rule-based security alerts are deterministic tools — not AI-based verification systems.
