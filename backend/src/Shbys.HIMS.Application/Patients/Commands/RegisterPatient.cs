using FluentValidation;
using MediatR;
using Shbys.HIMS.Application.Common.Interfaces;
using Shbys.HIMS.Application.Patients.Dtos;
using Shbys.HIMS.Domain.Entities;
using Shbys.HIMS.Domain.Enums;

namespace Shbys.HIMS.Application.Patients.Commands;

/// <summary>Register a new patient. National ID is OPTIONAL; an MRN is always generated.</summary>
public sealed record RegisterPatientCommand(
    string FirstName,
    string? LastName,
    string? FatherName,
    string? GrandFatherName,
    Gender Gender,
    DateOnly? DateOfBirth,
    short? EstimatedAgeYears,
    string? PhonePrimary,
    string? BloodGroup,
    long? ProvinceId,
    long? DistrictId,
    string? AddressLine,
    IReadOnlyList<PatientIdentifierDto>? Identifiers) : IRequest<PatientDto>;

public sealed class RegisterPatientValidator : AbstractValidator<RegisterPatientCommand>
{
    public RegisterPatientValidator()
    {
        // Error messages are KEYS — the frontend localizes them (never English display text).
        RuleFor(x => x.FirstName).NotEmpty().WithMessage("validation.required").MaximumLength(100);
        RuleFor(x => x.Gender).IsInEnum().WithMessage("validation.gender.invalid");

        // Either a DOB or an estimated age must be provided (DOB often unknown locally).
        RuleFor(x => x).Must(x => x.DateOfBirth is not null || x.EstimatedAgeYears is not null)
            .WithMessage("validation.age.required");

        When(x => !string.IsNullOrWhiteSpace(x.PhonePrimary), () =>
            RuleFor(x => x.PhonePrimary!).Matches(@"^0\d{9}$").WithMessage("validation.phone.invalid"));

        // National ID is NOT required; only validate the value when an ID is supplied.
        RuleForEach(x => x.Identifiers).ChildRules(id =>
            id.When(i => i.IdType != IdentifierType.None,
                () => id.RuleFor(i => i.IdValue).NotEmpty().WithMessage("validation.id.valueRequired")));
    }
}

public sealed class RegisterPatientHandler(
    IRepository<Patient> patients,
    IMrnGenerator mrn,
    ITenantProvider tenant,
    IUnitOfWork uow) : IRequestHandler<RegisterPatientCommand, PatientDto>
{
    public async Task<PatientDto> Handle(RegisterPatientCommand cmd, CancellationToken ct)
    {
        var hospitalId = tenant.HospitalId
            ?? throw new InvalidOperationException("A hospital context is required to register a patient.");

        var patient = new Patient
        {
            HospitalId = hospitalId,
            Mrn = await mrn.NextAsync(hospitalId, ct),
            FirstName = cmd.FirstName.Trim(),
            LastName = cmd.LastName?.Trim(),
            FatherName = cmd.FatherName?.Trim(),
            GrandFatherName = cmd.GrandFatherName?.Trim(),
            Gender = cmd.Gender,
            DateOfBirth = cmd.DateOfBirth,
            EstimatedAgeYears = cmd.EstimatedAgeYears,
            PhonePrimary = cmd.PhonePrimary,
            BloodGroup = cmd.BloodGroup,
            ProvinceId = cmd.ProvinceId,
            DistrictId = cmd.DistrictId,
            AddressLine = cmd.AddressLine,
        };

        foreach (var id in cmd.Identifiers ?? Array.Empty<PatientIdentifierDto>())
        {
            if (id.IdType == IdentifierType.None) continue;
            patient.Identifiers.Add(new PatientIdentifier
            {
                HospitalId = hospitalId,
                IdType = id.IdType,
                IdValue = id.IdValue,
                IssuingAuthority = id.IssuingAuthority,
                ExpiryDate = id.ExpiryDate,
            });
        }

        await patients.AddAsync(patient, ct);
        await uow.SaveChangesAsync(ct);

        return patient.ToDto();
    }
}
