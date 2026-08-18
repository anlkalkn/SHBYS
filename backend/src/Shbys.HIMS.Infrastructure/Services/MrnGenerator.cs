using Microsoft.EntityFrameworkCore;
using Shbys.HIMS.Application.Common.Interfaces;
using Shbys.HIMS.Infrastructure.Persistence;

namespace Shbys.HIMS.Infrastructure.Services;

/// <summary>
/// Generates Medical Record Numbers in the form {HOSPITAL_CODE}-{yyMM}-{SEQ}, e.g. KBL-2606-000147.
/// Sequence value comes from a SQL Server SEQUENCE object so allocation is atomic and gap-tolerant.
/// </summary>
public sealed class MrnGenerator(AppDbContext db, IDateTime clock) : IMrnGenerator
{
    public async Task<string> NextAsync(long hospitalId, CancellationToken ct)
    {
        var code = await db.Hospitals.Where(h => h.Id == hospitalId)
            .Select(h => h.Code).FirstOrDefaultAsync(ct) ?? "GEN";

        // Atomic, gap-tolerant sequence allocation.
        var seq = await db.Database
            .SqlQuery<long>($"SELECT NEXT VALUE FOR pat.MrnSequence AS [Value]")
            .FirstAsync(ct);

        var yymm = clock.UtcNow.ToString("yyMM");
        return $"{code}-{yymm}-{seq:D6}";
    }
}

public sealed class SystemDateTime : IDateTime
{
    public DateTime UtcNow => DateTime.UtcNow;
}
