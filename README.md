# SHBYS — Afghan Hospital Information Management System (HIMS/HIS)

A modern, enterprise-grade, multi-hospital Hospital Information Management System designed
for hospitals in Afghanistan. Built for healthcare workers who may have limited technical
experience: **usability, simplicity, accessibility, and operational speed are first-class
requirements.**

> **Languages:** Dari (`fa-AF`, default), Pashto (`ps-AF`), English (`en-US`)
> **Direction:** Full RTL ⇄ LTR support with instant, no-refresh switching.

---

## Solution at a Glance

| Layer        | Technology                                                                 |
|--------------|----------------------------------------------------------------------------|
| Frontend     | Next.js (App Router) · TypeScript · Material UI (MUI) · Emotion RTL cache   |
| Backend      | ASP.NET Core 10 Web API · Clean Architecture · Repository Pattern          |
| Data Access  | EF Core (writes/domain) + Dapper (read-heavy reports & dashboards)          |
| Database     | SQL Server 2025 · Multi-tenant · Audit log · Soft delete · Always On ready  |
| Security     | JWT · RBAC · Permission matrix · Audit trail · Session & password policies  |
| i18n         | `next-intl` message catalogs · centralized keys · zero hardcoded strings    |

---

## Repository Layout

```
SHBYS-Afghan/
├── README.md                      ← you are here
├── docs/                          ← full architecture & design documentation
│   ├── 01-system-architecture.md
│   ├── 02-database-schema.md
│   ├── 03-backend-structure.md
│   ├── 04-frontend-structure.md
│   ├── 05-localization-rtl.md
│   ├── 06-security-architecture.md
│   ├── 07-navigation-and-user-flows.md
│   └── 08-ui-ux-wireframes.md
├── database/
│   └── schema.sql                 ← SQL Server 2025 DDL (core tables, indexes, audit)
├── backend/                       ← ASP.NET Core 10 — Clean Architecture
│   ├── Shbys.HIMS.sln
│   └── src/
│       ├── Shbys.HIMS.Domain/         ← entities, enums, domain contracts (no deps)
│       ├── Shbys.HIMS.Application/    ← use-cases, DTOs, interfaces, validators
│       ├── Shbys.HIMS.Infrastructure/ ← EF Core, Dapper, repositories, auth, multitenancy
│       └── Shbys.HIMS.WebApi/         ← controllers, middleware, DI, JWT, Swagger
└── frontend/                      ← Next.js + TypeScript + MUI
    ├── package.json
    ├── next.config.mjs
    └── src/
        ├── app/                       ← App Router pages (localized)
        ├── components/                ← shared UI (AppShell, LanguageSwitcher, cards…)
        ├── lib/                       ← API client, theme, RTL cache, auth helpers
        ├── i18n/                      ← request config + routing
        └── messages/                  ← en-US.json · fa-AF.json · ps-AF.json
```

## Where to start reading

1. **[docs/01-system-architecture.md](docs/01-system-architecture.md)** — the big picture, C4-style.
2. **[docs/05-localization-rtl.md](docs/05-localization-rtl.md)** — the RTL/LTR + i18n strategy (the heart of the UX).
3. **[docs/02-database-schema.md](docs/02-database-schema.md)** + **[database/schema.sql](database/schema.sql)** — the data model.
4. **[docs/06-security-architecture.md](docs/06-security-architecture.md)** — auth, RBAC, audit, sessions.

## Running locally (after scaffolding is fleshed out)

```bash
# Backend
cd backend
dotnet restore
dotnet ef database update -p src/Shbys.HIMS.Infrastructure -s src/Shbys.HIMS.WebApi
dotnet run --project src/Shbys.HIMS.WebApi      # → https://localhost:7080/swagger

# Frontend
cd frontend
npm install
npm run dev                                      # → http://localhost:3000 (default locale fa-AF)
```

## Core Modules

Dashboard · Patient Management · Appointments · Clinical · Laboratory · Radiology ·
Pharmacy · Admission (IPD) · Billing · Reporting · Administration (users, roles, audit).

See **[docs/07-navigation-and-user-flows.md](docs/07-navigation-and-user-flows.md)** for the
module map, role-based navigation, and primary user flows.
