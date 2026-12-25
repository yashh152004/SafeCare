# SafeCare Space — Backend Configuration Guide (Phase 1A)

## 1. Required & Optional Environment Variables

Never commit real credentials, database passwords, or JWT secrets to Git. Provide these values via environment variables (see `backend/.env.example`):

| Variable | Required | Default | Description |
|---|---|---|---|
| `SERVER_PORT` | No | `8080` | HTTP port for the Spring Boot API server. |
| `DB_URL` | Yes (prod/dev) | `jdbc:postgresql://localhost:5432/safecare_space` | PostgreSQL or Neon PostgreSQL JDBC URL (use `?sslmode=require` for Neon). |
| `DB_USERNAME` | Yes (prod/dev) | `postgres` | PostgreSQL database username. |
| `DB_PASSWORD` | Yes (prod/dev) | *(empty)* | PostgreSQL database password. |
| `JPA_DDL_AUTO` | No | `validate` | Hibernate schema validation mode (`validate` recommended with `database/schema.sql`). |
| `CORS_ALLOWED_ORIGINS` | No | `http://localhost:5173` | Comma-separated frontend origin(s) allowed for credentialed requests. |
| `JWT_SECRET` | **Yes** | *(none — fails fast if absent)* | Random secret >= 32 characters (256 bits) for HS256 JWT signing. |
| `JWT_EXPIRATION_MS` | No | `3600000` | JWT validity duration in milliseconds (default: 1 hour). |
| `JWT_ISSUER` | No | `safecare-space` | Expected JWT `iss` claim. |
| `AUTH_COOKIE_NAME` | No | `SAFECARE_AUTH` | Name of the HttpOnly authentication cookie. |
| `AUTH_COOKIE_SECURE` | No | `false` | Set `true` in HTTPS production environments. |
| `AUTH_COOKIE_SAME_SITE` | No | `Lax` | Cookie SameSite policy (`Lax` or `Strict`; `None` requires `Secure=true`). |
| `APP_CERTIFICATE_STORAGE_DIR` | No | `./private-storage/certificates` | Private filesystem directory (outside web root) for doctor certificates. |
| `APP_CERTIFICATE_MAX_SIZE_BYTES` | No | `5242880` | Maximum doctor certificate upload size in bytes (5 MB). |
| `APP_BOOTSTRAP_ADMIN_ENABLED` | No | `false` | Enable controlled one-time provisioning of an `ACTIVE` `ADMIN` account via env vars. |
| `APP_BOOTSTRAP_ADMIN_NAME` | When enabled | *(empty)* | Initial admin full name. |
| `APP_BOOTSTRAP_ADMIN_EMAIL` | When enabled | *(empty)* | Initial admin email. |
| `APP_BOOTSTRAP_ADMIN_PHONE` | When enabled | *(empty)* | Initial admin phone number. |
| `APP_BOOTSTRAP_ADMIN_PASSWORD` | When enabled | *(empty)* | Initial admin strong password (hashed via BCrypt; never logged). |

---

## 2. Authentication & Security Model

- **JWT Transport**: Signed HS256 JWT stored in an `HttpOnly`, `SameSite=Lax` (and `Secure` in HTTPS) cookie (`SAFECARE_AUTH`). Never stored in `localStorage`.
- **CSRF Protection**: Spring Security double-submit cookie (`XSRF-TOKEN` cookie paired with `X-XSRF-TOKEN` header) enforced on all cookie-authenticated state-changing requests (`PUT`, `POST`, `PATCH`, `DELETE`), automatically handled by the frontend Axios client.
- **JWT Claims**: Minimal claims only — `sub` (UUID user ID), `role`, `jti` (unique token ID), `iss`, `iat`, `exp`. Never contains passwords, medical records, or certificate contents.
- **Logout Revocation**: `POST /api/auth/logout` clears the cookie and revokes the token's `jti` immediately until expiry.
- **Password Security**: BCrypt hashing via Spring Security `BCryptPasswordEncoder`.

---

## 3. Integration Points for Phase 1B & Phase 2

- **Phase 1B (Role-Based Dashboards & Authorization Matrix)**:
  - Read the authenticated user from `GET /api/auth/me` (already wired into `AuthContext`).
  - Use `@PreAuthorize("hasRole('...')")` / method security or URL matchers in `SecurityConfig` on top of the `ROLE_<USER_ROLE>` authorities already populated by `JwtAuthenticationFilter`.
- **Phase 2 (Three-Level Admin Approval)**:
  - Query pending users via `UserRepository` (`accountStatus == AccountStatus.PENDING_APPROVAL`).
  - Reference `users(id)` (`UUID`) from `approval_requests` and `approval_votes`.
  - Transition `user.accountStatus` from `PENDING_APPROVAL` to `ACTIVE` only after 3 independent administrator approvals (or to `REJECTED` on any rejection). Once `ACTIVE`, the existing Phase 1A login endpoint automatically allows sign-in.
