# 06 — Security Architecture

## 1. Authentication (JWT)

- **Login** → validate credentials → issue short-lived **access token** (JWT, ~15 min) +
  long-lived **refresh token** (rotating, stored hashed in `sec.UserSessions`).
- Access token claims: `sub` (userId), `hospitalId`, `roles`, `perm` (permission codes), `locale`, `jti`.
- Refresh tokens are **rotated** on every use; the old one is revoked. Reuse of a revoked token
  → revoke the whole session chain (theft detection).
- Tokens delivered to the web app via **httpOnly, Secure, SameSite cookies** (preferred over
  localStorage to mitigate XSS token theft).

## 2. Authorization — RBAC + permission matrix

```
User ──< UserRoles >── Role ──< RolePermissions >── Permission
```

- The **permission** is the unit of authorization (`patients.write`, `lab.results.approve`, …).
- Roles are configurable bundles of permissions, **per hospital** (system roles seeded, then
  cloneable/editable by a Hospital Admin).
- API enforces with `[HasPermission("...")]`; a custom `PermissionPolicyProvider` builds policies
  on demand. The frontend mirrors with a `<Can permission>` gate and nav filtering — but the
  **server is the source of truth** (never trust the client).

### Permission matrix (illustrative)

| Permission \ Role | SuperAdmin | HospAdmin | Doctor | Nurse | Recept. | Pharm | Lab | Rad | Cashier |
|---|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|
| dashboard.view       | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| patients.read        | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| patients.write       | ✅ | ✅ | ➖ | ➖ | ✅ | ➖ | ➖ | ➖ | ➖ |
| appointments.manage  | ✅ | ✅ | ✅ | ➖ | ✅ | ➖ | ➖ | ➖ | ➖ |
| clinical.write       | ✅ | ➖ | ✅ | ◐ | ➖ | ➖ | ➖ | ➖ | ➖ |
| lab.results.enter    | ✅ | ➖ | ➖ | ➖ | ➖ | ➖ | ✅ | ➖ | ➖ |
| lab.results.approve  | ✅ | ➖ | ✅ | ➖ | ➖ | ➖ | ◐ | ➖ | ➖ |
| radiology.report     | ✅ | ➖ | ✅ | ➖ | ➖ | ➖ | ➖ | ✅ | ➖ |
| pharmacy.dispense    | ✅ | ➖ | ➖ | ➖ | ➖ | ✅ | ➖ | ➖ | ➖ |
| pharmacy.inventory   | ✅ | ✅ | ➖ | ➖ | ➖ | ✅ | ➖ | ➖ | ➖ |
| admission.manage     | ✅ | ✅ | ✅ | ✅ | ✅ | ➖ | ➖ | ➖ | ➖ |
| billing.manage       | ✅ | ✅ | ➖ | ➖ | ➖ | ➖ | ➖ | ➖ | ✅ |
| reports.view         | ✅ | ✅ | ◐ | ➖ | ➖ | ◐ | ◐ | ◐ | ◐ |
| admin.users          | ✅ | ✅ | ➖ | ➖ | ➖ | ➖ | ➖ | ➖ | ➖ |
| audit.view           | ✅ | ✅ | ➖ | ➖ | ➖ | ➖ | ➖ | ➖ | ➖ |

✅ default-granted · ◐ configurable/contextual · ➖ not granted. Every cell is editable by an admin.

## 3. Multi-tenant isolation

- `hospitalId` claim drives an EF Core **global query filter** on every tenant-scoped entity.
- Writes are stamped with the caller's `hospitalId`; a user can never read or write another
  hospital's data unless they are **Super Admin** (and such cross-tenant access is itself audited).

## 4. Audit trail & data-change history

- EF `SaveChanges` interceptor records every Insert/Update/Delete/SoftDelete to `sec.AuditLogs`
  with **before/after JSON**, user, hospital, correlation id, IP, UTC timestamp.
- `AuditLogs` is **append-only** (no update/delete), partitioned monthly for retention.
- "Data Change History" UI lets admins view the full timeline for any record (who/what/when).

## 5. Session management

- `sec.UserSessions` tracks active sessions (device, IP, issued/expires/revoked).
- Admins can **view and revoke** sessions; logout revokes the refresh token.
- Idle and absolute session timeouts enforced; concurrent-session limits configurable.

## 6. Password policy

- Configurable min length, complexity, and expiry.
- Hashing: **Argon2id** (or PBKDF2-HMAC-SHA256, high iteration) with per-user salt — never plain.
- `sec.PasswordHistory` prevents reuse of the last N passwords.
- Account **lockout** after configurable failed attempts (`FailedLoginCount` / `IsLocked`).
- `MustChangePassword` forces rotation on first login / admin reset.

## 7. Login history & activity tracking

- Every login attempt (success/failure + reason) → `sec.LoginHistory`.
- User activity (which records viewed/changed) is derivable from `AuditLogs` + read-audit hooks
  on sensitive endpoints (e.g. opening a patient chart).

## 8. Transport & app hardening

- TLS everywhere; HSTS. Secrets via environment/secret store (never in source).
- Output is parameterized (EF/Dapper) → SQL injection safe; inputs validated (FluentValidation).
- CORS locked to the known frontend origin(s); anti-CSRF for cookie auth.
- Rate limiting on auth endpoints; `ProblemDetails` never leaks stack traces in production.
- Security headers (CSP, X-Content-Type-Options, Referrer-Policy) at the reverse proxy / Next.js.

## 9. Traceability guarantee

> Every critical change is traceable: **who** (UserId), **where** (HospitalId, IP), **when**
> (UTC), **what** (entity + before/after), tied together by a **CorrelationId** that also appears
> in application logs — so an action can be followed end-to-end from request to row change.
