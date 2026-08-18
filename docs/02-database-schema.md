# 02 — Database Schema

SQL Server 2025. Multi-tenant, audited, soft-deletable, Always On AG ready.
Full DDL: **[../database/schema.sql](../database/schema.sql)**.

## 1. Conventions

- **PK**: `BIGINT IDENTITY` surrogate `Id` (or `UNIQUEIDENTIFIER` where cross-system merge is likely).
- **Tenant**: every tenant-scoped table has `HospitalId BIGINT NOT NULL` → `Hospitals(Id)`, indexed first in composite indexes.
- **Audit columns** (on every business table):
  `CreatedAtUtc DATETIME2`, `CreatedBy BIGINT`, `ModifiedAtUtc DATETIME2 NULL`, `ModifiedBy BIGINT NULL`.
- **Soft delete**: `IsDeleted BIT NOT NULL DEFAULT 0`, `DeletedAtUtc DATETIME2 NULL`, `DeletedBy BIGINT NULL`.
- **Concurrency**: `RowVersion ROWVERSION` on mutable aggregates.
- **Time**: all timestamps UTC (`DATETIME2(3)`).
- **Localizable lookups**: reference data stores a `Code` + names in 3 languages
  (`NameEn`, `NameFa`, `NamePs`) so the API can stay language-neutral.
- **Filtered unique indexes** respect soft delete: `WHERE IsDeleted = 0`.

## 2. Schema Groups (bounded contexts)

| Schema | Tables (representative) |
|---|---|
| `org`  | Hospitals, Departments, Wards, Beds, Rooms |
| `sec`  | Users, Roles, Permissions, RolePermissions, UserRoles, UserSessions, LoginHistory, AuditLogs, PasswordHistory |
| `pat`  | Patients, PatientIdentifiers, Allergies, PatientAllergies, PatientAttachments, NextOfKin |
| `sch`  | Appointments, DoctorSchedules, QueueTickets |
| `clin` | Encounters, Diagnoses, ClinicalNotes, Prescriptions, PrescriptionItems, VitalSigns, FollowUpPlans |
| `lab`  | LabTests (catalog), LabOrders, LabOrderItems, LabSamples, LabResults |
| `rad`  | RadiologyProcedures (catalog), RadiologyOrders, RadiologyReports, RadiologyImages |
| `pharm`| Medications, PharmacyStock, StockBatches, DispenseRecords, StockMovements |
| `adm`  | Admissions, BedAssignments, Discharges |
| `bill` | Services (catalog), Invoices, InvoiceLines, Payments |
| `ref`  | Countries, Provinces, Districts, ICD10 codes, generic CodeLookups |

## 3. Core Entity Relationships (text ERD)

```
Hospitals 1───* Departments 1───* Wards 1───* Rooms 1───* Beds
Hospitals 1───* Users *───* Roles *───* Permissions      (via UserRoles / RolePermissions)

Patients (MRN) 1───* PatientIdentifiers        (type: Tazkira | Passport | Other | None)
              1───* PatientAllergies *──1 Allergies
              1───* PatientAttachments
              1───* Encounters
              1───* Appointments
              1───* Admissions
              1───* Invoices

Appointments *──1 Users(Doctor)  *──1 Patients   *──1 Departments
Encounters   *──1 Patients  *──1 Users(Doctor)  1───* Diagnoses
             1───* ClinicalNotes  1───* Prescriptions 1───* PrescriptionItems
             1───* VitalSigns

LabOrders   *──1 Encounters  1───* LabOrderItems *──1 LabTests  1───* LabResults
LabOrderItems 1───* LabSamples
RadiologyOrders *──1 Encounters 1───* RadiologyReports 1───* RadiologyImages

PrescriptionItems  →  DispenseRecords *──1 Medications  →  StockMovements
Medications 1───* StockBatches ;  PharmacyStock keeps on-hand per hospital+medication

Admissions *──1 Patients  *──1 Wards  1───* BedAssignments *──1 Beds  1───1 Discharges
Invoices   1───* InvoiceLines *──1 Services ;  Invoices 1───* Payments
```

## 4. Patient Identity Model (critical)

National ID (Tazkira) is **optional**. The system identity is the **MRN**.

```
Patients
  Id            BIGINT PK
  HospitalId    BIGINT
  Mrn           VARCHAR(20)   -- unique per hospital, system-generated, PRIMARY identifier
  FirstName / LastName / FatherName / GrandFatherName
  Gender / DateOfBirth (nullable) / EstimatedAgeYears (when DOB unknown)
  PhonePrimary / PhoneSecondary
  ProvinceId / DistrictId / AddressLine
  ...audit + soft delete

PatientIdentifiers              -- ZERO or MORE per patient
  Id            BIGINT PK
  PatientId     BIGINT FK
  IdType        TINYINT         -- 1=Tazkira(NationalID) 2=Passport 3=Other 9=None
  IdValue       VARCHAR(60) NULL
  IssuingAuthority / ExpiryDate NULL
```

**MRN generation:** `{HOSPITAL_PREFIX}-{yyMM}-{SEQ}` e.g. `KBL-2606-000147`.
Sequence is per hospital, gap-tolerant, allocated inside the registration transaction
(via a `SEQUENCE` object or a `HiLo`/`NextValueFor` allocator) to avoid collisions.

**Search index** supports MRN, National ID, Passport, Phone, Full Name (see schema.sql for the
covering/filtered indexes powering the Dapper search query).

## 5. Audit, Sessions, Security tables

```
AuditLogs        Id, HospitalId, UserId, Action(Insert/Update/Delete/SoftDelete),
                 EntityName, EntityKey, BeforeJson, AfterJson, CorrelationId, AtUtc, Ip
LoginHistory     Id, UserId, HospitalId, AtUtc, Ip, UserAgent, Success, FailureReason
UserSessions     Id, UserId, RefreshTokenHash, IssuedAtUtc, ExpiresAtUtc, RevokedAtUtc, Ip, Device
PasswordHistory  Id, UserId, PasswordHash, ChangedAtUtc        -- prevents reuse
Permissions      Id, Code('patients.read', 'lab.results.approve' ...), Module, NameEn/Fa/Ps
RolePermissions  RoleId, PermissionId
```

`AuditLogs` is append-only (no soft delete, no updates). Partition by `AtUtc` month for retention.

## 6. Indexing & Performance Notes

- Composite indexes always lead with `HospitalId` (tenant locality).
- `Patients`: filtered unique `(HospitalId, Mrn) WHERE IsDeleted = 0`;
  search-supporting indexes on `PhonePrimary`, `(LastName, FirstName)`, and on
  `PatientIdentifiers(IdType, IdValue)`.
- Dashboard KPIs read from **indexed views / Dapper aggregate queries** scoped by `HospitalId` and date.
- `LabResults`, `Encounters`, `Invoices`: index on `(HospitalId, <date>)` for daily operational reports.
- Reporting workloads can be routed to **read-only AG replicas**.

## 7. Always On Availability Group readiness

- No reliance on `IDENTITY` reseed across nodes beyond normal AG semantics.
- All write transactions short and explicit; no cross-database transactions.
- App uses a single logical connection string with `MultiSubnetFailover=True`;
  reporting uses a second connection string with `ApplicationIntent=ReadOnly`.
- No local temp state; all durable state in the AG-protected database.
