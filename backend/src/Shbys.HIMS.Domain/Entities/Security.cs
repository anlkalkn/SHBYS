using Shbys.HIMS.Domain.Common;
using Shbys.HIMS.Domain.Enums;

namespace Shbys.HIMS.Domain.Entities;

public class Hospital : AuditableEntity, IAggregateRoot
{
    public string Code { get; set; } = default!;          // MRN prefix, e.g. "KBL"
    public string NameEn { get; set; } = default!;
    public string NameFa { get; set; } = default!;
    public string NamePs { get; set; } = default!;
    public long? ProvinceId { get; set; }
    public string? Phone { get; set; }
    public bool IsActive { get; set; } = true;
}

public class User : AuditableEntity, IAggregateRoot
{
    /// <summary>NULL = Super Administrator (cross-tenant).</summary>
    public long? HospitalId { get; set; }
    public string Username { get; set; } = default!;
    public byte[] PasswordHash { get; set; } = default!;
    public byte[] PasswordSalt { get; set; } = default!;
    public string FullName { get; set; } = default!;
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public bool IsActive { get; set; } = true;
    public bool IsLocked { get; set; }
    public int FailedLoginCount { get; set; }
    public DateTime? PasswordChangedAtUtc { get; set; }
    public bool MustChangePassword { get; set; } = true;
    public string PreferredLocale { get; set; } = "fa-AF";

    public ICollection<UserRole> UserRoles { get; set; } = new List<UserRole>();
}

public class Role : BaseEntity
{
    public long? HospitalId { get; set; }                 // NULL = system role
    public string Code { get; set; } = default!;
    public string NameEn { get; set; } = default!;
    public string NameFa { get; set; } = default!;
    public string NamePs { get; set; } = default!;
    public bool IsSystem { get; set; }
    public bool IsDeleted { get; set; }

    public ICollection<RolePermission> RolePermissions { get; set; } = new List<RolePermission>();
}

public class Permission : BaseEntity
{
    public string Code { get; set; } = default!;          // e.g. "lab.results.approve"
    public string Module { get; set; } = default!;
    public string NameEn { get; set; } = default!;
    public string NameFa { get; set; } = default!;
    public string NamePs { get; set; } = default!;
}

public class UserRole { public long UserId { get; set; } public long RoleId { get; set; }
    public User User { get; set; } = default!; public Role Role { get; set; } = default!; }

public class RolePermission { public long RoleId { get; set; } public long PermissionId { get; set; }
    public Role Role { get; set; } = default!; public Permission Permission { get; set; } = default!; }

/// <summary>Append-only audit record (written by the SaveChanges interceptor).</summary>
public class AuditLog : BaseEntity
{
    public long? HospitalId { get; set; }
    public long? UserId { get; set; }
    public AuditAction Action { get; set; }
    public string EntityName { get; set; } = default!;
    public string EntityKey { get; set; } = default!;
    public string? BeforeJson { get; set; }
    public string? AfterJson { get; set; }
    public string? CorrelationId { get; set; }
    public string? Ip { get; set; }
    public DateTime AtUtc { get; set; }
}
