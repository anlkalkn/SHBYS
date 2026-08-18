using Shbys.HIMS.Domain.Enums;

namespace Shbys.HIMS.Application.Patients.Dtos;

public sealed record PatientListItemDto(
    long Id, string Mrn, string FullName, Gender Gender,
    int? Age, string? PhonePrimary, DateTime? LastVisitUtc);

public sealed record PatientIdentifierDto(IdentifierType IdType, string? IdValue, string? IssuingAuthority, DateOnly? ExpiryDate);

public sealed record PatientDto(
    long Id,
    string Mrn,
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
    IReadOnlyList<PatientIdentifierDto> Identifiers);
