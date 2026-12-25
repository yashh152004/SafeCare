# SafeCare Space

### Secure Healthcare and Radiation Safety Management Platform

**SafeCare Space** is a secure web application designed to verify hospital users, protect confidential medical records, manage patient–doctor relationships and track radiation exposure.

The platform uses a three-administrator approval mechanism to ensure that no user can access the application until all three authorised administrators approve their account.

---

## 1. Project Overview

Healthcare environments require secure access to patient information, reliable identification of healthcare professionals and proper monitoring of occupational radiation exposure.

SafeCare Space brings these requirements together in one centralised platform.

The application provides:
- Three-level user registration approval.
- Role-based authentication and access control.
- Patient–doctor connection management.
- Secure medical-record management.
- Restricted medical-record access with time-based permissions.
- Radiation exposure tracking for hospital staff and astronauts.
- Basic certificate information checking.
- Activity history and security alerts.

The system ensures that each user can access only the information and features permitted by their role and authorised relationships.

## 2. Problem Statement

Healthcare systems handle sensitive personal and medical information. Unauthorised access, unverified professional accounts, uncontrolled medical-record sharing and insufficient radiation monitoring can create serious privacy and safety concerns.

SafeCare Space aims to address these challenges through a centralised platform with controlled registration, independent administrator approval, secure medical-record access and radiation exposure monitoring.

## 3. Project Objectives

- Verify new platform users through three independent administrator approvals.
- Provide secure authentication and role-based dashboards.
- Establish trusted patient–doctor relationships.
- Protect medical records from unauthorised access.
- Support temporary access to restricted medical records.
- Track radiation exposure and display cumulative exposure status.
- Provide basic certificate information consistency checking.
- Maintain application activity and security history.

## 4. User Roles and Permissions

| Role | Main responsibilities |
|---|---|
| Patient | Find doctors, send connection requests and view personal medical records. |
| Doctor | Accept patients, add and view authorised records, and assign a nurse to each patient. |
| Nurse | View normal medical records of assigned patients. |
| Safety Officer | Enter radiation readings and notes, and view everyone's exposure totals and colour status. |
| Astronaut | View personal radiation readings, career exposure total and colour status. |
| Admin 1 | Review registration and special-access requests, and view activity history. |
| Admin 2 | Review registration and special-access requests, and view activity history. |
| Admin 3 | Review registration and special-access requests, and view activity history. |

Every role receives a separate dashboard and appropriate permissions. The backend checks permissions on every protected request.

## 5. Project Modules

### Module 1: Sign-up, Authentication and Three-Level Approval

This module manages user registration, login and account activation.

Features:
- Registration for all supported roles.
- Doctor registration details and certificate upload.
- Secure login using JWT authentication.
- Password hashing using BCrypt.
- Three independent administrator accounts.
- Registration approval and rejection.
- Approval progress tracking.
- Role-based dashboard access.

**Approval workflow:**

Registration → Admin 1 review → Admin 2 review → Admin 3 review → Account activation.

Business rules:
- All three administrators must approve an application before activation.
- One rejection blocks account activation.
- An application remains pending while any decision is outstanding.
- Each administrator can vote only once per request.
- An administrator cannot vote on their own registration.
- Rejection requires a reason.
- All decisions are recorded with administrator identity and timestamp.

### Module 2: Patient–Doctor Connection Management

This module manages relationships between patients, doctors and nurses.

Features:
- Patients can search for approved doctors.
- Patients can send connection requests.
- Doctors can accept or reject requests.
- A patient can have multiple doctors.
- Doctors can assign one nurse to each patient.
- Patients and doctors can view their connected users.
- Existing relationships remain intact when new doctors join.

**Workflow:**

Patient searches for doctor → Sends request → Doctor reviews → Accepts or rejects → Connection status is updated.

### Module 3: Medical Record Management and Restricted Access

This module manages medical information with role-based and relationship-based permissions.

Features:
- Doctors can add and view records of authorised patients.
- Patients can view only their own records.
- Nurses can view normal records of assigned patients.
- Nurses cannot access restricted records.
- Restricted records require an approved access request.
- Special access is time-limited.
- The server checks access expiry whenever a restricted record is opened.

**Important rule:** Expired access must be rejected by the backend even if the frontend still displays an old link or page.

### Module 4: Radiation Exposure Tracking and Safety Management

This module tracks radiation exposure for hospital staff and astronauts using the same calculation logic, with different measurement periods and demonstration thresholds.

#### Radiation exposure thresholds

| Parameter | Hospital staff | Astronaut |
|---|---:|---:|
| Measurement period | Last 12 months | Whole career |
| Amber status | 20 mSv | 400 mSv |
| Red status | 30 mSv | 600 mSv |
| Red status message | Not cleared for radiation duty | Not cleared for a space mission |

These are demonstration thresholds for this project. The astronaut threshold is a project assumption, not a universal NASA limit. Amber thresholds are also project-defined early warnings.

Actual hospital radiation-safety compliance must follow applicable AERB requirements, including relevant annual and five-year limits. Actual astronaut exposure decisions must follow the applicable space agency standards. The prototype must not be used to make real-world duty or mission-clearance decisions.

#### What needs to be developed

**Database table: `dose_readings`**

Stores:
- `person_id`
- `amount_msv`
- `reading_date`
- `note` (optional)

**Screen 1: Radiation – Safety Officer**
- Form to enter radiation readings.
- Select the relevant person.
- Enter exposure amount and optional notes.
- View people and their cumulative exposure.
- Display GREEN, AMBER or RED status.

**Screen 2: My Radiation – Staff and Astronauts**
- View personal radiation readings.
- View cumulative exposure.
- Display colour status.
- Astronauts see their career exposure total.

#### APIs

| Method | Endpoint | Permission | Purpose |
|---|---|---|---|
| POST | `/doses` | Safety Officer | Save a radiation reading. |
| GET | `/doses/summary` | Safety Officer | View everyone's total and colour status. |
| GET | `/doses/me` | Authenticated user | View personal readings, total and colour status. |

The reading amount must be greater than zero.

#### Radiation calculation logic

The system calculates the total dynamically rather than storing the total or colour.

For hospital staff, readings are counted over the last 12 months. For astronauts, readings are counted over their career.

The demonstration calculation is:

```java
boolean astronaut = role.equals("ASTRONAUT");

LocalDate startDate = astronaut
    ? LocalDate.of(1900, 1, 1)
    : LocalDate.now().minusYears(1);

double amber = astronaut ? 400 : 20;
double red = astronaut ? 600 : 30;

String colour = total >= red ? "RED"
              : total >= amber ? "AMBER"
              : "GREEN";
```

The backend calculates the total and colour whenever a summary is requested.

#### Astronaut workflow

1. Astronaut registers and selects the ASTRONAUT role.
2. The application undergoes three-admin approval.
3. A safety officer enters the astronaut's radiation reading after a mission.
4. The astronaut logs in.
5. The astronaut views personal readings, career total and colour status.

### Module 5: Certificate Information Check

This module provides a basic certificate consistency check to assist administrators during doctor registration review.

It is not an AI-based approval system or official professional verification service.

Workflow:

1. An administrator opens the doctor's uploaded JPG or PNG certificate.
2. Tesseract.js extracts the text in the browser.
3. Regex patterns mask phone numbers, email addresses and Aadhaar numbers in displayed extracted text.
4. The extracted name and licence number are compared with the registration form.
5. The application displays MATCH or MISMATCH.
6. The administrator makes the final approval or rejection decision.

**Important:** OCR and text matching are only assistance tools. A MATCH does not prove that a doctor is genuine, and a MISMATCH does not automatically establish fraud. Official verification requires appropriate authoritative sources.

### Module 6: Activity History and Security Alerts

This module maintains a history of important activities performed within the platform.

Activities include:
- Login attempts.
- Successful logins and failed logins.
- Administrator approval and rejection decisions.
- Patient–doctor connection activities.
- Medical-record views.
- Restricted-access requests and approvals.
- Radiation reading entries.
- Other important security-related events.

**Security alerts:**

| Condition | Alert |
|---|---|
| Five failed login attempts on one account | Failed-login alert |
| Ten or more medical records opened by one person within ten minutes | Unusual record-access alert |

Administrators can view activity history and relevant alerts.

Activity history should be append-only through application permissions. Ordinary users must not be able to edit or delete recorded events.

---

## 6. Technology Stack

The project uses the following proposed technology stack.

| Part | Technology | Purpose |
|---|---|---|
| Frontend | React + Vite | Builds the user interfaces. |
| Page navigation | React Router | Handles application routes. |
| Backend | Java 21 + Spring Boot | Processes requests and enforces business rules. |
| Database access | Spring Data JPA | Database operations through Java entities. |
| Authentication | Spring Security + JWT | User authentication and role permissions. |
| Password security | BCrypt | Secure password hashing. |
| Database | PostgreSQL on Neon | Stores application data. |
| Certificate reading | Tesseract.js | Extracts text from certificate images in the browser. |
| Information masking | Regex | Masks selected sensitive information. |
| Version control | Git and GitHub | Code sharing and collaboration. |
| Automated checks | GitHub Actions | Builds and checks code after changes. |
| Hosting | Render | Hosts the frontend/backend services, subject to deployment configuration. |

The project does not require a separate AI service or machine-learning infrastructure for the currently defined features. Certificate checking, masking and alerts use OCR and predefined rules.

## 7. High-Level System Architecture

```mermaid
flowchart TD
    U[Users]
    FE[React + Vite Frontend]
    BE[Spring Boot Backend]
    SEC[Spring Security + JWT]
    DB[(PostgreSQL - Neon)]
    OCR[Tesseract.js - Browser]
    FILE[Certificate Images]
    AUDIT[Activity History]

    U --> FE
    FE --> BE
    BE --> SEC
    SEC --> DB
    FE --> OCR
    OCR --> FE
    BE --> FILE
    BE --> AUDIT
    AUDIT --> DB
```

The frontend communicates with the backend through REST APIs. The frontend never connects directly to the database.

The backend is responsible for authentication, authorisation, validation, business logic and database operations.

## 8. Database Design

The project uses one shared PostgreSQL database schema.

The seven main tables are:

| Table | Purpose |
|---|---|
| `users` | Stores name, role, password hash, account status and certificate information/reference. |
| `approval_requests` | Stores new account and special-access requests, including expiry information. |
| `approval_votes` | Stores individual administrator decisions. |
| `connections` | Stores patient, doctor, assigned nurse and relationship status. |
| `medical_records` | Stores patient medical records and normal/restricted classification. |
| `dose_readings` | Stores radiation exposure readings. |
| `audit_log` | Stores who performed an activity and when. |

All team members should follow the shared `schema.sql` file and coordinate any database changes.

Additional supporting tables or fields may be introduced if required for secure implementation, without duplicating existing data.

## 9. Getting Started

### Prerequisites

Install the following development tools:

- Git
- Java 21 JDK
- Maven
- Node.js and npm
- PostgreSQL
- IntelliJ IDEA or VS Code
- Postman

### Step 1: Clone the repository

```bash
git clone <REPOSITORY_URL>
cd SafeCare-Space
```

Replace the placeholder with the actual team repository URL.

### Step 2: Understand the project structure

Before implementing a feature, inspect the existing frontend, backend, database and documentation directories.

### Step 3: Configure the database

- Create or access the team's PostgreSQL database.
- Configure the database connection in the backend.
- Apply the shared database schema or migration scripts.
- Use environment variables for database credentials.

### Step 4: Start the backend

From the backend directory:

```bash
mvn spring-boot:run
```

### Step 5: Start the frontend

From the frontend directory:

```bash
npm install
npm run dev
```

The frontend development server will display its local URL.

Actual folder names, ports and environment-variable names must follow the repository's configuration.

## 10. Suggested Repository Structure

```text
SafeCare-Space/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── routes/
│   │   └── assets/
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   └── test/
│   └── pom.xml
│
├── database/
│   └── schema.sql
│
├── docs/
│   ├── architecture/
│   ├── api/
│   └── diagrams/
│
├── .github/
│   └── workflows/
│
├── .gitignore
└── README.md
```

This is a suggested structure. The team should preserve the existing repository structure where implementation has already started.

## 11. Development and Team Collaboration Guidelines

Since multiple team members are working on different modules, maintain a common development approach.

1. Each member should work on their assigned module.
2. Understand the existing codebase before modifying files.
3. Use the shared user identity and authentication system.
4. Follow the common database schema.
5. Coordinate API endpoints and request/response formats.
6. Avoid modifying another member's module without discussion.
7. Do not create duplicate user, role or authentication implementations.
8. Validate all important operations on the backend.
9. Test changes before merging.
10. Keep documentation updated.
11. Communicate integration requirements with the team.

### Git workflow

Create a separate feature branch:

```bash
git checkout -b feature/your-module-name
```

Stage and commit changes:

```bash
git add .
git commit -m "Implement module feature"
```

Push the branch:

```bash
git push origin feature/your-module-name
```

Create a Pull Request for review before merging into the team's agreed integration branch.

## 12. Security and Privacy Guidelines

- Passwords must be hashed using BCrypt.
- JWT authentication must be validated on protected requests.
- Role permissions must be enforced on the backend.
- Patient–doctor relationships must be checked before record access.
- Restricted-record expiry must be checked on every request.
- Nurses must never access restricted medical records.
- Certificate images must be stored securely.
- Sensitive information should not appear unnecessarily in logs.
- Audit history should be protected against unauthorised modification.
- Database credentials and secrets must never be committed to GitHub.
- HTTPS must be used in deployed environments.

## 13. Checks Before the Demonstration

The team should verify the following scenarios:

- [ ] A user with only two approvals cannot log in.
- [ ] One administrator rejection blocks account activation.
- [ ] An administrator cannot vote on their own registration.
- [ ] A patient cannot open another patient's medical record.
- [ ] A nurse cannot open a restricted record.
- [ ] An expired special-access permission is rejected.
- [ ] Staff at the demo red threshold show RED status.
- [ ] Astronauts at the demo career red threshold show RED status.
- [ ] A certificate with a different name displays MISMATCH.
- [ ] Five failed login attempts generate an alert.
- [ ] Ten or more record views within ten minutes generate an alert.
- [ ] Every important action appears in activity history.
- [ ] A safety officer can add readings, but other roles cannot.
- [ ] A user can view only their own radiation readings through the personal endpoint.

## 14. Development Roadmap

| Module | Development focus |
|---|---|
| Module 1 | Registration, authentication and three-admin approval |
| Module 2 | Patient–doctor connections and nurse assignment |
| Module 3 | Medical records and restricted access |
| Module 4 | Radiation exposure monitoring |
| Module 5 | Certificate information consistency check |
| Module 6 | Activity history and security alerts |

All modules should integrate into the same application and shared database.

## 15. Important Project Rules

- Use only fictional patients, doctors, certificates and radiation readings during development and demonstrations.
- Do not describe the certificate check as official doctor verification.
- Do not describe basic OCR, masking or predefined alerts as advanced AI.
- Do not allow administrators to override radiation limits.
- Clearly identify radiation thresholds as demonstration values.
- Real hospital implementations must follow applicable AERB requirements, including relevant five-year exposure provisions.
- Real astronaut radiation monitoring must follow the applicable space agency's safety standards.
- Do not treat the prototype's RED status as a real-world medical or occupational clearance decision.

## 16. Future Scope

Potential future improvements include:

- Integration with authoritative medical registration systems.
- Integration with hospital information systems.
- Secure medical-record interoperability.
- Radiation-monitoring device integration.
- More advanced security monitoring.
- Mobile application support.
- Additional administrative reporting and analytics.

## 17. Disclaimer

SafeCare Space is an academic and software development project. The application is intended for demonstration and learning purposes. Real-world use involving medical records, professional verification or radiation safety requires appropriate legal, clinical, cybersecurity, privacy and regulatory validation.

---

**SafeCare Space – Building a More Secure, Trusted and Connected Healthcare Environment.**