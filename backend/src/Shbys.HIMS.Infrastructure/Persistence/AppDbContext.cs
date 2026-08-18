using Microsoft.EntityFrameworkCore;
using Shbys.HIMS.Application.Common.Interfaces;
using Shbys.HIMS.Domain.Entities;

namespace Shbys.HIMS.Infrastructure.Persistence;

/// <summary>
/// EF Core context. Applies multi-tenant + soft-delete global query filters and exposes the
/// aggregates used by the Application layer. Auditing/tenant stamping happen in interceptors.
/// </summary>
public class AppDbContext(DbContextOptions<AppDbContext> options, ITenantProvider tenant)
    : DbContext(options), IAppDbContext
{
    public DbSet<Hospital> Hospitals => Set<Hospital>();
    public DbSet<User> Users => Set<User>();
    public DbSet<Role> Roles => Set<Role>();
    public DbSet<Permission> Permissions => Set<Permission>();
    public DbSet<UserRole> UserRoles => Set<UserRole>();
    public DbSet<RolePermission> RolePermissions => Set<RolePermission>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();

    public DbSet<Patient> Patients => Set<Patient>();
    public DbSet<PatientIdentifier> PatientIdentifiers => Set<PatientIdentifier>();
    public DbSet<PatientAllergy> PatientAllergies => Set<PatientAllergy>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.HasDefaultSchema("dbo");
        b.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);

        // ---- Multi-tenant + soft-delete global query filters ----
        // Super Admin (no hospital context) sees across tenants; everyone else is scoped.
        b.Entity<Patient>().HasQueryFilter(p =>
            !p.IsDeleted && (tenant.IsSuperAdmin || p.HospitalId == tenant.HospitalId));

        b.Entity<PatientIdentifier>().HasQueryFilter(i =>
            !i.IsDeleted && (tenant.IsSuperAdmin || i.HospitalId == tenant.HospitalId));

        b.Entity<PatientAllergy>().HasQueryFilter(a =>
            !a.IsDeleted && (tenant.IsSuperAdmin || a.HospitalId == tenant.HospitalId));

        base.OnModelCreating(b);
    }
}
