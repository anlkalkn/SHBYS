# 01 — System Architecture

## 1. Goals & Constraints

| Driver | Implication on architecture |
|---|---|
| Non-technical healthcare users | Minimal-click UX, server does the heavy lifting, forgiving validation |
| Multi-hospital (multi-tenant) | `HospitalId` discriminator on every tenant-scoped table + query filter |
| Traceability / compliance | Append-only audit log, soft delete, data-change history |
| Performance under load | EF Core for writes, Dapper for dashboards/reports, read indexes |
| High availability | Stateless API (JWT), SQL Server Always On Availability Group ready |
| 3 languages + RTL/LTR | Localized frontend; backend returns codes/keys, not display text |

## 2. C4 — Context

```
        ┌───────────────────────────────────────────────────────────┐
        │                      Hospital Staff                        │
        │  Doctor · Nurse · Receptionist · Pharmacist · Lab · Radio  │
        │  Cashier · Hospital Admin · Super Admin                    │
        └───────────────┬───────────────────────────────────────────┘
                        │ HTTPS (browser / tablet / mobile web)
                        ▼
        ┌───────────────────────────┐      ┌──────────────────────────┐
        │   Next.js Web App (SSR)   │◀────▶│   Identity / JWT issuer   │
        │   MUI · i18n · RTL/LTR    │      │   (in WebApi)             │
        └───────────────┬───────────┘      └──────────────────────────┘
                        │ REST/JSON  (Authorization: Bearer)
                        ▼
        ┌───────────────────────────────────────────────────────────┐
        │              ASP.NET Core 10 Web API                       │
        │  Controllers → Application (use-cases) → Infrastructure    │
        └───────────────┬───────────────────────────┬───────────────┘
                        │ EF Core (writes)           │ Dapper (reads)
                        ▼                            ▼
        ┌───────────────────────────────────────────────────────────┐
        │      SQL Server 2025  (Always On AG: primary + replicas)   │
        │  OLTP tables · Audit log · Read-optimized views/indexes    │
        └───────────────────────────────────────────────────────────┘
                        │ blob refs
                        ▼
        ┌───────────────────────────┐
        │  File/Object storage      │  (attachments, radiology images, scanned IDs)
        └───────────────────────────┘
```

## 3. C4 — Containers & Responsibilities

### 3.1 Frontend (Next.js)
- **App Router** with locale segment (`/[locale]/...`) — server components for first paint,
  client components for interactive forms.
- **MUI + Emotion** with a direction-aware cache (`stylis-plugin-rtl`) so the *same* components
  render correctly in RTL and LTR.
- **next-intl** for message catalogs; the active locale also drives `dir` and MUI `direction`.
- Talks only to the Web API; holds no business rules.

### 3.2 Backend (Clean Architecture, 4 projects)
1. **Domain** — entities, value objects, enums, domain interfaces. No external dependencies.
2. **Application** — use-cases (commands/queries), DTOs, validation, abstractions
   (`IRepository<T>`, `ICurrentUser`, `ITenantProvider`, `IUnitOfWork`). Depends only on Domain.
3. **Infrastructure** — EF Core `DbContext`, Dapper read services, repository implementations,
   JWT, password hashing, audit interceptor, tenant resolution. Depends on Application + Domain.
4. **WebApi** — thin controllers, middleware (exception, tenant, audit context), DI composition,
   Swagger, JWT bearer config. Depends on Application + Infrastructure.

Dependency rule: **outer → inner only.** Domain knows nothing about EF, MUI, HTTP.

### 3.3 Data access split (EF Core + Dapper)
- **EF Core**: all writes, domain navigation, change tracking, audit interception, soft-delete &
  tenant **global query filters**. The single source of truth for the model.
- **Dapper**: high-volume read paths — dashboard KPIs, search grids, reports, paged lists.
  Hand-tuned SQL against indexes/views; bypasses change tracking for speed.

## 4. Cross-Cutting Concerns

| Concern | Mechanism |
|---|---|
| **Multi-tenancy** | `ITenantProvider` resolves `HospitalId` from the JWT claim; EF global query filter `e.HospitalId == _tenant.HospitalId`; Super Admin can cross tenants explicitly. |
| **Soft delete** | `ISoftDelete` (`IsDeleted`, `DeletedAtUtc`, `DeletedBy`); global filter hides deleted rows; delete = update. |
| **Audit** | EF `SaveChangesInterceptor` writes `AuditLogs` (entity, key, action, before/after JSON, user, hospital, UTC, correlation id). |
| **Concurrency** | `rowversion` column on mutable aggregates → optimistic concurrency. |
| **Validation** | FluentValidation in Application; returns localizable error *keys*, not English text. |
| **Errors** | `ProblemDetails` (RFC 7807) + a stable `errorCode` the frontend localizes. |
| **Correlation** | `X-Correlation-Id` middleware; flows into logs and audit rows. |
| **Time** | Everything stored UTC; frontend renders local + supports Hijri Shamsi (Jalali) display. |

## 5. Request Lifecycle (write path)

```
HTTP request
  → CorrelationId middleware
  → JWT auth → ClaimsPrincipal (userId, hospitalId, roles, permissions)
  → Authorization policy (permission-based)
  → Controller (maps to Command/Query)
  → Application use-case (validation → repository/UoW)
  → Infrastructure: EF Core SaveChanges
        ├─ TenantInterceptor stamps HospitalId
        ├─ AuditInterceptor records change
        └─ SoftDelete handled in SaveChanges
  → DB transaction commit
  → DTO result → ProblemDetails on failure
HTTP response
```

## 6. Deployment Topology (target)

```
[ Load balancer / reverse proxy (TLS) ]
        ├── Next.js node(s)          (stateless, horizontally scalable)
        └── Web API node(s)          (stateless, JWT — scale out freely)
                 └── SQL Server 2025 Always On AG
                       ├── Primary  (read/write)
                       └── Secondary replicas (read-only routing for reports)
[ Object storage ]  attachments/images
[ Centralized logs + metrics ]  Serilog → sink; health checks at /health
```

Statelessness everywhere except the database makes scaling and AG failover straightforward.
Read-only reporting can be routed to secondary replicas via `ApplicationIntent=ReadOnly`.

## 7. Architecture Decisions (ADR summary)

| # | Decision | Rationale |
|---|---|---|
| 1 | Clean Architecture, 4 projects | Testable, framework-independent domain, clear boundaries |
| 2 | EF Core **and** Dapper | Productivity for writes, raw speed for read-heavy clinical dashboards |
| 3 | Single shared DB, `HospitalId` discriminator | Simpler ops than DB-per-tenant; AG-friendly; global filters enforce isolation |
| 4 | MRN as primary patient identity | National ID is **not** guaranteed in Afghanistan |
| 5 | Permission-based authZ (not pure role) | Roles map to permission sets; permissions are the policy unit → configurable |
| 6 | Localize on the frontend; backend emits codes/keys | One source of truth for translations; API stays language-neutral |
| 7 | UTC storage + Jalali display | Correct globally; respects local calendar expectations |
