using Shbys.HIMS.Domain.Common;
using Shbys.HIMS.Domain.Entities;

namespace Shbys.HIMS.Application.Common.Interfaces;

/// <summary>Resolves the current tenant (hospital) from the authenticated principal.</summary>
public interface ITenantProvider
{
    long? HospitalId { get; }
    bool IsSuperAdmin { get; }
}

/// <summary>The authenticated user and their effective permission set.</summary>
public interface ICurrentUser
{
    long? UserId { get; }
    string? Username { get; }
    IReadOnlyCollection<string> Permissions { get; }
    bool HasPermission(string code);
}

public interface IDateTime { DateTime UtcNow { get; } }

/// <summary>Generates per-hospital Medical Record Numbers, e.g. KBL-2606-000147.</summary>
public interface IMrnGenerator
{
    Task<string> NextAsync(long hospitalId, CancellationToken ct);
}

public interface IPasswordHasher
{
    (byte[] hash, byte[] salt) Hash(string password);
    bool Verify(string password, byte[] hash, byte[] salt);
}

public interface IJwtTokenService
{
    (string accessToken, DateTime expiresUtc) CreateAccessToken(User user, IEnumerable<string> roles, IEnumerable<string> permissions);
    string CreateRefreshToken();
}

/// <summary>Generic repository — tenant & soft-delete filters are applied by the DbContext.</summary>
public interface IRepository<T> where T : BaseEntity
{
    Task<T?> GetByIdAsync(long id, CancellationToken ct);
    IQueryable<T> Query();
    Task AddAsync(T entity, CancellationToken ct);
    void Update(T entity);
    void Remove(T entity);   // soft-deletes if T : ISoftDelete
}

public interface IUnitOfWork { Task<int> SaveChangesAsync(CancellationToken ct); }

/// <summary>EF Core context surface exposed to the Application layer.</summary>
public interface IAppDbContext
{
    Task<int> SaveChangesAsync(CancellationToken ct);
}
