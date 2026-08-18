using MediatR;
using Microsoft.AspNetCore.Mvc;
using Shbys.HIMS.Application.Common.Models;
using Shbys.HIMS.Application.Patients.Commands;
using Shbys.HIMS.Application.Patients.Dtos;
using Shbys.HIMS.Application.Patients.Queries;
using Shbys.HIMS.WebApi.Authorization;

namespace Shbys.HIMS.WebApi.Controllers;

[ApiController]
[Route("api/patients")]
public sealed class PatientsController(IMediator mediator) : ControllerBase
{
    /// <summary>Search by MRN, National ID, Passport, phone, or name.</summary>
    [HttpGet]
    [HasPermission("patients.read")]
    public Task<PagedResult<PatientListItemDto>> Search(
        [FromQuery] string? term, [FromQuery] int page = 1, [FromQuery] int pageSize = 20,
        CancellationToken ct = default)
        => mediator.Send(new SearchPatientsQuery(term, page, pageSize), ct);

    [HttpGet("{id:long}")]
    [HasPermission("patients.read")]
    public async Task<ActionResult<PatientDto>> GetById(long id, CancellationToken ct)
    {
        var dto = await mediator.Send(new GetPatientByIdQuery(id), ct);
        return dto is null ? NotFound() : Ok(dto);
    }

    [HttpPost]
    [HasPermission("patients.write")]
    public async Task<ActionResult<PatientDto>> Register(RegisterPatientCommand command, CancellationToken ct)
    {
        var dto = await mediator.Send(command, ct);
        return CreatedAtAction(nameof(GetById), new { id = dto.Id }, dto);
    }
}
