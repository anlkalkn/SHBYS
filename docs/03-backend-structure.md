# 03 — Backend Structure (ASP.NET Core 10, Clean Architecture)

## 1. Project layout

```
backend/
├── Shbys.HIMS.sln
└── src/
    ├── Shbys.HIMS.Domain/
    │   ├── Common/         BaseEntity, IAuditable, ISoftDelete, ITenantScoped, IAggregateRoot
    │   ├── Entities/       Patient, Encounter, Appointment, LabOrder, Invoice, User, Role …
    │   ├── Enums/          Gender, IdType, AppointmentStatus, LabOrderStatus …
    │   └── Exceptions/     DomainException, NotFoundException
    │
    ├── Shbys.HIMS.Application/
    │   ├── Common/
    │   │   ├── Interfaces/ IAppDbContext, IUnitOfWork, IRepository<T>,
    │   │   │               ICurrentUser, ITenantProvider, IDashboardQueries (Dapper),
    │   │   │               IJwtTokenService, IPasswordHasher, IDateTime
    │   │   ├── Models/     Result<T>, PagedResult<T>, ErrorCodes
    │   │   └── Behaviors/  ValidationBehavior, AuditBehavior (MediatR pipeline)
    │   ├── Patients/       Commands/ Queries/ DTOs/ Validators/
    │   ├── Appointments/   …
    │   ├── Clinical/  Laboratory/  Radiology/  Pharmacy/  Admission/  Billing/
    │   ├── Reporting/      (Dapper-backed read models)
    │   └── Security/       Auth, Users, Roles, Permissions, Audit
    │
    ├── Shbys.HIMS.Infrastructure/
    │   ├── Persistence/
    │   │   ├── AppDbContext.cs          (EF Core; global query filters)
    │   │   ├── Configurations/          IEntityTypeConfiguration<T> per entity
    │   │   ├── Interceptors/            AuditSaveChangesInterceptor, TenantInterceptor
    │   │   ├── Repositories/            EfRepository<T>, UnitOfWork
    │   │   └── Dapper/                  SqlConnectionFactory, DashboardQueries, SearchQueries
    │   ├── Identity/        JwtTokenService, PasswordHasher (PBKDF2/Argon2), PermissionProvider
    │   ├── MultiTenancy/    TenantProvider (reads HospitalId claim)
    │   ├── Services/        CurrentUser, SystemDateTime, MrnGenerator
    │   └── DependencyInjection.cs
    │
    └── Shbys.HIMS.WebApi/
        ├── Controllers/    PatientsController, AppointmentsController, AuthController …
        ├── Middleware/      ExceptionHandlingMiddleware, CorrelationIdMiddleware
        ├── Authorization/   PermissionRequirement, PermissionHandler, PermissionPolicyProvider
        ├── Extensions/      ServiceCollection & WebApplication wiring
        ├── appsettings.json
        └── Program.cs
```

## 2. Dependency direction

```
WebApi ─────────────▶ Application ─────────────▶ Domain
   │                       ▲
   └────▶ Infrastructure ──┘   (implements Application interfaces)
```

Domain has **zero** package references. Application references Domain only (plus MediatR/
FluentValidation as pure abstractions). Infrastructure & WebApi are the only places that know
EF Core, Dapper, SQL Server, JWT.

## 3. Key abstractions (Application)

```csharp
public interface ITenantProvider { long? HospitalId { get; } bool IsSuperAdmin { get; } }

public interface ICurrentUser { long? UserId { get; } string? Username { get; }
                                IReadOnlyCollection<string> Permissions { get; } }

public interface IRepository<T> where T : BaseEntity {
    Task<T?> GetByIdAsync(long id, CancellationToken ct);
    IQueryable<T> Query();                       // tenant + soft-delete filters already applied
    Task AddAsync(T entity, CancellationToken ct);
    void Update(T entity);
    void SoftDelete(T entity);
}

public interface IUnitOfWork { Task<int> SaveChangesAsync(CancellationToken ct); }

// Dapper read side — bypasses EF for speed
public interface IDashboardQueries {
    Task<DashboardKpisDto> GetKpisAsync(long hospitalId, DateOnly day, CancellationToken ct);
}
public interface IPatientSearchQueries {
    Task<PagedResult<PatientListItemDto>> SearchAsync(PatientSearchQuery q, CancellationToken ct);
}
```

## 4. Multi-tenancy & soft delete (Infrastructure)

`AppDbContext` applies **global query filters** so every read is automatically tenant-scoped and
hides soft-deleted rows:

```csharp
modelBuilder.Entity<Patient>().HasQueryFilter(
    p => !p.IsDeleted && (_tenant.IsSuperAdmin || p.HospitalId == _tenant.HospitalId));
```

`SaveChangesAsync` interceptors:
- **TenantInterceptor** — stamps `HospitalId` on new tenant-scoped entities.
- **AuditInterceptor** — converts hard deletes of `ISoftDelete` into `IsDeleted = 1`, writes
  `Created*/Modified*` columns, and emits an `AuditLogs` row (before/after JSON) per change.

## 5. CQRS-lite with MediatR

- **Commands** mutate via EF Core repositories + `IUnitOfWork`.
- **Queries** for grids/dashboards go through Dapper read services (no tracking).
- Pipeline behaviors: `ValidationBehavior` (FluentValidation) → `AuditBehavior` → handler.

## 6. Error contract

All failures surface as RFC 7807 `ProblemDetails` plus a stable machine code:

```json
{ "type":"...","title":"Validation failed","status":400,
  "errorCode":"patient.mrn.duplicate",
  "errors": { "phonePrimary": ["validation.phone.invalid"] } }
```

The frontend maps `errorCode` / error keys to localized messages — **the API never returns
display-language text.**

## 7. Authorization

Permission-based policies (not raw roles). A custom `PermissionPolicyProvider` materializes a
policy per permission code on demand; `[HasPermission("lab.results.approve")]` guards endpoints.
Roles are simply named bundles of permissions, fully configurable per hospital.

## 8. Representative controller

```csharp
[ApiController, Route("api/patients")]
public class PatientsController(IMediator mediator) : ControllerBase
{
    [HttpGet, HasPermission("patients.read")]
    public Task<PagedResult<PatientListItemDto>> Search([FromQuery] PatientSearchQuery q, CancellationToken ct)
        => mediator.Send(q, ct);

    [HttpPost, HasPermission("patients.write")]
    public async Task<ActionResult<PatientDto>> Register(RegisterPatientCommand cmd, CancellationToken ct)
    {
        var dto = await mediator.Send(cmd, ct);
        return CreatedAtAction(nameof(GetById), new { id = dto.Id }, dto);
    }

    [HttpGet("{id:long}"), HasPermission("patients.read")]
    public Task<PatientDto> GetById(long id, CancellationToken ct)
        => mediator.Send(new GetPatientByIdQuery(id), ct);
}
```
