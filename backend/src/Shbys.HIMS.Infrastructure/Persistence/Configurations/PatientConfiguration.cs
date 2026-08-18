using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Shbys.HIMS.Domain.Entities;

namespace Shbys.HIMS.Infrastructure.Persistence.Configurations;

public sealed class PatientConfiguration : IEntityTypeConfiguration<Patient>
{
    public void Configure(EntityTypeBuilder<Patient> e)
    {
        e.ToTable("Patients", "pat");
        e.HasKey(p => p.Id);

        e.Property(p => p.Mrn).HasMaxLength(20).IsRequired();
        e.Property(p => p.FirstName).HasMaxLength(100).IsRequired();
        e.Property(p => p.LastName).HasMaxLength(100);
        e.Property(p => p.FatherName).HasMaxLength(100);
        e.Property(p => p.GrandFatherName).HasMaxLength(100);
        e.Property(p => p.PhonePrimary).HasMaxLength(25);
        e.Property(p => p.BloodGroup).HasMaxLength(3);
        e.Property(p => p.RowVersion).IsRowVersion();

        // Filtered unique MRN per hospital (respects soft delete).
        e.HasIndex(p => new { p.HospitalId, p.Mrn }).IsUnique().HasFilter("[IsDeleted] = 0");
        e.HasIndex(p => new { p.HospitalId, p.PhonePrimary }).HasFilter("[IsDeleted] = 0");
        e.HasIndex(p => new { p.HospitalId, p.LastName, p.FirstName }).HasFilter("[IsDeleted] = 0");

        e.HasMany(p => p.Identifiers).WithOne(i => i.Patient)
            .HasForeignKey(i => i.PatientId).OnDelete(DeleteBehavior.Cascade);
    }
}

public sealed class PatientIdentifierConfiguration : IEntityTypeConfiguration<PatientIdentifier>
{
    public void Configure(EntityTypeBuilder<PatientIdentifier> e)
    {
        e.ToTable("PatientIdentifiers", "pat");
        e.HasKey(i => i.Id);
        e.Property(i => i.IdValue).HasMaxLength(60);
        e.Property(i => i.IssuingAuthority).HasMaxLength(120);
        e.HasIndex(i => new { i.IdType, i.IdValue }).HasFilter("[IsDeleted] = 0");
    }
}
