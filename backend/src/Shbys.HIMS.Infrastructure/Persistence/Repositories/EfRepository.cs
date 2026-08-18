using Microsoft.EntityFrameworkCore;
using Shbys.HIMS.Application.Common.Interfaces;
using Shbys.HIMS.Domain.Common;

namespace Shbys.HIMS.Infrastructure.Persistence.Repositories;

/// <summary>Generic EF repository. Global query filters (tenant + soft delete) apply to Query().</summary>
public sealed class EfRepository<T>(AppDbContext db) : IRepository<T> where T : BaseEntity
{
    private readonly DbSet<T> _set = db.Set<T>();

    public Task<T?> GetByIdAsync(long id, CancellationToken ct) =>
        _set.FirstOrDefaultAsync(e => e.Id == id, ct);

    public IQueryable<T> Query() => _set.AsQueryable();

    public async Task AddAsync(T entity, CancellationToken ct) => await _set.AddAsync(entity, ct);

    public void Update(T entity) => _set.Update(entity);

    // Soft delete is handled by the audit interceptor for ISoftDelete entities.
    public void Remove(T entity) => _set.Remove(entity);
}

public sealed class UnitOfWork(AppDbContext db) : IUnitOfWork
{
    public Task<int> SaveChangesAsync(CancellationToken ct) => db.SaveChangesAsync(ct);
}
