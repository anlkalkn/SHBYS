using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Shbys.HIMS.Application.Common.Interfaces;
using Shbys.HIMS.Domain.Common;
using Shbys.HIMS.Domain.Entities;
using Shbys.HIMS.Domain.Enums;

namespace Shbys.HIMS.Infrastructure.Persistence.Interceptors;

/// <summary>
/// Stamps audit columns, converts hard deletes of ISoftDelete entities into soft deletes, and
/// writes an append-only AuditLog row (before/after JSON) for every tracked change.
/// </summary>
public sealed class AuditSaveChangesInterceptor(
    ICurrentUser currentUser,
    ITenantProvider tenant,
    IDateTime clock) : SaveChangesInterceptor
{
    public override ValueTask<InterceptionResult<int>> SavingChangesAsync(
        DbContextEventData eventData, InterceptionResult<int> result, CancellationToken ct = default)
    {
        var context = eventData.Context;
        if (context is not null) Apply(context);
        return base.SavingChangesAsync(eventData, result, ct);
    }

    public override InterceptionResult<int> SavingChanges(DbContextEventData eventData, InterceptionResult<int> result)
    {
        if (eventData.Context is not null) Apply(eventData.Context);
        return base.SavingChanges(eventData, result);
    }

    private void Apply(DbContext context)
    {
        var now = clock.UtcNow;
        var userId = currentUser.UserId;
        var auditRows = new List<AuditLog>();

        foreach (var entry in context.ChangeTracker.Entries().ToList())
        {
            if (entry.Entity is AuditLog) continue; // never audit the audit table

            // Tenant stamping for new tenant-scoped rows.
            if (entry.State == EntityState.Added && entry.Entity is ITenantScoped scoped && scoped.HospitalId == 0 && tenant.HospitalId is { } hid)
                scoped.HospitalId = hid;

            // Created/Modified columns.
            if (entry.Entity is IAuditable auditable)
            {
                if (entry.State == EntityState.Added)
                {
                    auditable.CreatedAtUtc = now;
                    auditable.CreatedBy = userId;
                }
                else if (entry.State == EntityState.Modified)
                {
                    auditable.ModifiedAtUtc = now;
                    auditable.ModifiedBy = userId;
                }
            }

            // Convert hard delete → soft delete.
            if (entry.State == EntityState.Deleted && entry.Entity is ISoftDelete sd)
            {
                entry.State = EntityState.Modified;
                sd.IsDeleted = true;
                sd.DeletedAtUtc = now;
                sd.DeletedBy = userId;
            }

            var action = entry.State switch
            {
                EntityState.Added => (AuditAction?)AuditAction.Insert,
                EntityState.Modified => entry.Entity is ISoftDelete { IsDeleted: true } ? AuditAction.SoftDelete : AuditAction.Update,
                EntityState.Deleted => AuditAction.Delete,
                _ => null
            };
            if (action is null) continue;

            auditRows.Add(new AuditLog
            {
                HospitalId = (entry.Entity as ITenantScoped)?.HospitalId ?? tenant.HospitalId,
                UserId = userId,
                Action = action.Value,
                EntityName = entry.Metadata.ClrType.Name,
                EntityKey = entry.Properties.FirstOrDefault(p => p.Metadata.IsPrimaryKey())?.CurrentValue?.ToString() ?? "",
                BeforeJson = action == AuditAction.Insert ? null : Serialize(entry, original: true),
                AfterJson = action == AuditAction.Delete ? null : Serialize(entry, original: false),
                AtUtc = now,
            });
        }

        if (auditRows.Count > 0) context.Set<AuditLog>().AddRange(auditRows);
    }

    private static string Serialize(EntityEntry entry, bool original)
    {
        var data = entry.Properties
            .Where(p => !p.Metadata.IsPrimaryKey())
            .ToDictionary(
                p => p.Metadata.Name,
                p => original ? p.OriginalValue : p.CurrentValue);
        return JsonSerializer.Serialize(data);
    }
}
