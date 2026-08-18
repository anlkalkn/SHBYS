using Shbys.HIMS.Domain.Common;
using Shbys.HIMS.Domain.Enums;

namespace Shbys.HIMS.Domain.Entities;

/// <summary>
/// A patient. The <see cref="Mrn"/> (Medical Record Number) is the PRIMARY identifier.
/// National identity (Tazkira) is optional — see <see cref="Identifiers"/>.
/// </summary>
public class Patient : AuditableEntity, IAggregateRoot, ITenantScoped
{
    public long HospitalId { get; set; }

    /// <summary>System-generated, unique per hospital. The primary way to identify a patient.</summary>
    public string Mrn { get; set; } = default!;

    public string FirstName { get; set; } = default!;
    public string? LastName { get; set; }
    public string? FatherName { get; set; }
    public string? GrandFatherName { get; set; }

    public Gender Gender { get; set; }
    public DateOnly? DateOfBirth { get; set; }
    /// <summary>Used when an exact date of birth is unknown (common locally).</summary>
    public short? EstimatedAgeYears { get; set; }

    public string? PhonePrimary { get; set; }
    public string? PhoneSecondary { get; set; }

    public long? ProvinceId { get; set; }
    public long? DistrictId { get; set; }
    public string? AddressLine { get; set; }

    public string? BloodGroup { get; set; }
    public string? PreferredLocale { get; set; }

    public ICollection<PatientIdentifier> Identifiers { get; set; } = new List<PatientIdentifier>();
    public ICollection<PatientAllergy> Allergies { get; set; } = new List<PatientAllergy>();

    public string FullName =>
        string.Join(' ', new[] { FirstName, LastName }.Where(s => !string.IsNullOrWhiteSpace(s)));
}

/// <summary>Zero or more identity documents per patient (Tazkira / Passport / Other / None).</summary>
public class PatientIdentifier : BaseEntity, ITenantScoped, ISoftDelete
{
    public long HospitalId { get; set; }
    public long PatientId { get; set; }
    public IdentifierType IdType { get; set; }
    public string? IdValue { get; set; }
    public string? IssuingAuthority { get; set; }
    public DateOnly? ExpiryDate { get; set; }

    public bool IsDeleted { get; set; }
    public DateTime? DeletedAtUtc { get; set; }
    public long? DeletedBy { get; set; }

    public Patient Patient { get; set; } = default!;
}

public class PatientAllergy : BaseEntity, ITenantScoped, ISoftDelete
{
    public long HospitalId { get; set; }
    public long PatientId { get; set; }
    public long? AllergyId { get; set; }
    public string? FreeText { get; set; }
    public byte? Severity { get; set; }   // 1=Mild 2=Moderate 3=Severe
    public DateTime NotedAtUtc { get; set; }

    public bool IsDeleted { get; set; }
    public DateTime? DeletedAtUtc { get; set; }
    public long? DeletedBy { get; set; }
}
