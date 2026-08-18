using MediatR;
using Shbys.HIMS.Application.Common.Interfaces;
using Shbys.HIMS.Application.Common.Models;
using Shbys.HIMS.Application.Patients.Dtos;
using Shbys.HIMS.Domain.Entities;

namespace Shbys.HIMS.Application.Patients.Queries;

/// <summary>Search patients by MRN, National ID, Passport, phone, or name (Dapper read path).</summary>
public sealed record SearchPatientsQuery(string? Term, int Page = 1, int PageSize = 20)
    : IRequest<PagedResult<PatientListItemDto>>;

public sealed class SearchPatientsHandler(IPatientSearchQueries search, ITenantProvider tenant)
    : IRequestHandler<SearchPatientsQuery, PagedResult<PatientListItemDto>>
{
    public Task<PagedResult<PatientListItemDto>> Handle(SearchPatientsQuery q, CancellationToken ct)
    {
        var hospitalId = tenant.HospitalId ?? 0;
        var page = Math.Max(1, q.Page);
        var size = Math.Clamp(q.PageSize, 1, 100);
        return search.SearchAsync(hospitalId, q.Term, page, size, ct);
    }
}

public sealed record GetPatientByIdQuery(long Id) : IRequest<PatientDto?>;

public sealed class GetPatientByIdHandler(IRepository<Patient> patients)
    : IRequestHandler<GetPatientByIdQuery, PatientDto?>
{
    public async Task<PatientDto?> Handle(GetPatientByIdQuery q, CancellationToken ct)
    {
        var patient = await patients.GetByIdAsync(q.Id, ct);
        return patient?.ToDto();
    }
}
