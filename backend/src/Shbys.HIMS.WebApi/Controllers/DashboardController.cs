using Microsoft.AspNetCore.Mvc;
using Shbys.HIMS.Application.Common.Interfaces;
using Shbys.HIMS.WebApi.Authorization;

namespace Shbys.HIMS.WebApi.Controllers;

[ApiController]
[Route("api/dashboard")]
public sealed class DashboardController(IDashboardQueries dashboard, ITenantProvider tenant) : ControllerBase
{
    [HttpGet("kpis")]
    [HasPermission("dashboard.view")]
    public async Task<ActionResult<DashboardKpisDto>> Kpis([FromQuery] DateOnly? day, CancellationToken ct)
    {
        if (tenant.HospitalId is not { } hospitalId) return BadRequest(new { errorCode = "tenant.required" });
        var target = day ?? DateOnly.FromDateTime(DateTime.UtcNow);
        return Ok(await dashboard.GetKpisAsync(hospitalId, target, ct));
    }
}
