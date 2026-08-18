using Dapper;
using Shbys.HIMS.Application.Common.Interfaces;
using Shbys.HIMS.Application.Common.Models;
using Shbys.HIMS.Application.Patients.Dtos;
using Shbys.HIMS.Domain.Enums;

namespace Shbys.HIMS.Infrastructure.Persistence.Dapper;

/// <summary>
/// High-performance patient search (MRN, National ID, Passport, phone, full name) via Dapper.
/// Bypasses EF change tracking; relies on the filtered/covering indexes from schema.sql.
/// </summary>
public sealed class PatientSearchQueries(ISqlConnectionFactory factory) : IPatientSearchQueries
{
    public async Task<PagedResult<PatientListItemDto>> SearchAsync(
        long hospitalId, string? term, int page, int pageSize, CancellationToken ct)
    {
        var offset = (page - 1) * pageSize;
        var like = string.IsNullOrWhiteSpace(term) ? null : $"%{term.Trim()}%";
        var exact = term?.Trim();

        const string sql = @"
;WITH matched AS (
    SELECT p.Id, p.Mrn, p.FirstName, p.LastName, p.Gender, p.DateOfBirth, p.EstimatedAgeYears,
           p.PhonePrimary,
           lastVisit = (SELECT MAX(e.StartedAtUtc) FROM clin.Encounters e
                        WHERE e.PatientId = p.Id AND e.IsDeleted = 0)
    FROM pat.Patients p
    WHERE p.HospitalId = @hospitalId AND p.IsDeleted = 0
      AND (
            @exact IS NULL
         OR p.Mrn = @exact
         OR p.PhonePrimary = @exact
         OR EXISTS (SELECT 1 FROM pat.PatientIdentifiers i
                    WHERE i.PatientId = p.Id AND i.IsDeleted = 0 AND i.IdValue = @exact)
         OR p.FirstName LIKE @like OR p.LastName LIKE @like OR p.PhonePrimary LIKE @like
          )
)
SELECT COUNT(*) FROM matched;
SELECT * FROM matched
ORDER BY (CASE WHEN Mrn = @exact THEN 0 ELSE 1 END), LastName, FirstName
OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY;";

        await using var conn = factory.CreateReadOnly();
        await using var multi = await conn.QueryMultipleAsync(new CommandDefinition(sql,
            new { hospitalId, exact, like, offset, pageSize }, cancellationToken: ct));

        var total = await multi.ReadSingleAsync<long>();
        var rows = await multi.ReadAsync<PatientRow>();

        var items = rows.Select(r => new PatientListItemDto(
            r.Id, r.Mrn, JoinName(r.FirstName, r.LastName), (Gender)r.Gender,
            CalcAge(r.DateOfBirth, r.EstimatedAgeYears), r.PhonePrimary, r.lastVisit)).ToList();

        return new PagedResult<PatientListItemDto>(items, page, pageSize, total);
    }

    private static string JoinName(string first, string? last) =>
        string.IsNullOrWhiteSpace(last) ? first : $"{first} {last}";

    private static int? CalcAge(DateTime? dob, short? estimated)
    {
        if (estimated is not null) return estimated;
        if (dob is null) return null;
        var today = DateTime.UtcNow;
        var age = today.Year - dob.Value.Year;
        if (dob.Value.Date > today.AddYears(-age)) age--;
        return age;
    }

    private sealed record PatientRow(
        long Id, string Mrn, string FirstName, string? LastName, byte Gender,
        DateTime? DateOfBirth, short? EstimatedAgeYears, string? PhonePrimary, DateTime? lastVisit);
}
