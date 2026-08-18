namespace Shbys.HIMS.Domain.Common;

/// <summary>Marks an aggregate root (consistency boundary).</summary>
public interface IAggregateRoot { }

/// <summary>Standard created/modified auditing columns.</summary>
public interface IAuditable
{
    DateTime CreatedAtUtc { get; set; }
    long? CreatedBy { get; set; }
    DateTime? ModifiedAtUtc { get; set; }
    long? ModifiedBy { get; set; }
}

/// <summary>Soft-delete support — rows are never physically removed.</summary>
public interface ISoftDelete
{
    bool IsDeleted { get; set; }
    DateTime? DeletedAtUtc { get; set; }
    long? DeletedBy { get; set; }
}

/// <summary>Tenant discriminator for multi-hospital isolation.</summary>
public interface ITenantScoped
{
    long HospitalId { get; set; }
}

/// <summary>Base for all persisted entities.</summary>
public abstract class BaseEntity
{
    public long Id { get; set; }
}

/// <summary>Base for tenant-scoped, audited, soft-deletable aggregates.</summary>
public abstract class AuditableEntity : BaseEntity, IAuditable, ISoftDelete
{
    public DateTime CreatedAtUtc { get; set; }
    public long? CreatedBy { get; set; }
    public DateTime? ModifiedAtUtc { get; set; }
    public long? ModifiedBy { get; set; }

    public bool IsDeleted { get; set; }
    public DateTime? DeletedAtUtc { get; set; }
    public long? DeletedBy { get; set; }

    /// <summary>Optimistic concurrency token (maps to SQL Server ROWVERSION).</summary>
    public byte[]? RowVersion { get; set; }
}
