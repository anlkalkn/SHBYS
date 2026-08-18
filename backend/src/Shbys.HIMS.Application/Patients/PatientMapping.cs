using Shbys.HIMS.Application.Patients.Dtos;
using Shbys.HIMS.Domain.Entities;

namespace Shbys.HIMS.Application.Patients;

internal static class PatientMapping
{
    public static PatientDto ToDto(this Patient p) => new(
        p.Id, p.Mrn, p.FirstName, p.LastName, p.FatherName, p.GrandFatherName,
        p.Gender, p.DateOfBirth, p.EstimatedAgeYears, p.PhonePrimary, p.BloodGroup,
        p.ProvinceId, p.DistrictId, p.AddressLine,
        p.Identifiers
            .Where(i => !i.IsDeleted)
            .Select(i => new PatientIdentifierDto(i.IdType, i.IdValue, i.IssuingAuthority, i.ExpiryDate))
            .ToList());
}
