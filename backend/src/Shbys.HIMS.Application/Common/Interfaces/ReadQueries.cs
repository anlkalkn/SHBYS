using Shbys.HIMS.Application.Common.Models;
using Shbys.HIMS.Application.Patients.Dtos;

namespace Shbys.HIMS.Application.Common.Interfaces;

/// <summary>Dapper-backed dashboard aggregates (read-optimized, no EF tracking).</summary>
public interface IDashboardQueries
{
    Task<DashboardKpisDto> GetKpisAsync(long hospitalId, DateOnly day, CancellationToken ct);
}

/// <summary>Dapper-backed patient search across MRN, National ID, Passport, phone, name.</summary>
public interface IPatientSearchQueries
{
    Task<PagedResult<PatientListItemDto>> SearchAsync(
        long hospitalId, string? term, int page, int pageSize, CancellationToken ct);
}

public sealed record DashboardKpisDto(
    int PatientsToday,
    int AdmissionsToday,
    int AppointmentsToday,
    int AppointmentsTotalSlots,
    decimal OccupancyRate,
    int LabPendingApproval,
    int PharmacyLowStock);
