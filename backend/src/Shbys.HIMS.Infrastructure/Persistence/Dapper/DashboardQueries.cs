using Dapper;
using Shbys.HIMS.Application.Common.Interfaces;

namespace Shbys.HIMS.Infrastructure.Persistence.Dapper;

/// <summary>Read-optimized dashboard KPI aggregation (Dapper, routed to a read replica).</summary>
public sealed class DashboardQueries(ISqlConnectionFactory factory) : IDashboardQueries
{
    public async Task<DashboardKpisDto> GetKpisAsync(long hospitalId, DateOnly day, CancellationToken ct)
    {
        var from = day.ToDateTime(TimeOnly.MinValue);
        var to = from.AddDays(1);

        const string sql = @"
DECLARE @beds INT = (SELECT COUNT(*) FROM org.Beds WHERE HospitalId = @hospitalId AND IsDeleted = 0);
DECLARE @occupied INT = (SELECT COUNT(*) FROM org.Beds WHERE HospitalId = @hospitalId AND IsDeleted = 0 AND Status = 2);

SELECT
  PatientsToday          = (SELECT COUNT(DISTINCT PatientId) FROM clin.Encounters
                            WHERE HospitalId=@hospitalId AND IsDeleted=0 AND StartedAtUtc>=@from AND StartedAtUtc<@to),
  AdmissionsToday        = (SELECT COUNT(*) FROM adm.Admissions
                            WHERE HospitalId=@hospitalId AND IsDeleted=0 AND AdmittedAtUtc>=@from AND AdmittedAtUtc<@to),
  AppointmentsToday      = (SELECT COUNT(*) FROM sch.Appointments
                            WHERE HospitalId=@hospitalId AND IsDeleted=0 AND ScheduledStartUtc>=@from AND ScheduledStartUtc<@to),
  AppointmentsTotalSlots = @beds,
  OccupancyRate          = CASE WHEN @beds = 0 THEN 0 ELSE CAST(@occupied AS DECIMAL(9,2)) / @beds END,
  LabPendingApproval     = (SELECT COUNT(*) FROM lab.LabOrders
                            WHERE HospitalId=@hospitalId AND IsDeleted=0 AND Status=4),
  PharmacyLowStock       = (SELECT COUNT(*) FROM pharm.Medications m
                            WHERE (m.HospitalId=@hospitalId OR m.HospitalId IS NULL) AND m.IsActive=1
                              AND (SELECT ISNULL(SUM(b.QuantityOnHand),0) FROM pharm.StockBatches b
                                   WHERE b.MedicationId=m.Id AND b.HospitalId=@hospitalId) <= m.ReorderLevel);";

        await using var conn = factory.CreateReadOnly();
        return await conn.QuerySingleAsync<DashboardKpisDto>(new CommandDefinition(sql,
            new { hospitalId, from, to }, cancellationToken: ct));
    }
}
