/* ============================================================================
   SHBYS — Afghan Hospital Information Management System
   SQL Server 2025 schema (core).  Multi-tenant · Audited · Soft-delete · AG-ready.

   Conventions
     - Surrogate PK: BIGINT IDENTITY (Id)
     - Tenant column: HospitalId BIGINT NOT NULL (leads composite indexes)
     - Audit cols:    CreatedAtUtc/CreatedBy/ModifiedAtUtc/ModifiedBy
     - Soft delete:   IsDeleted/DeletedAtUtc/DeletedBy  (+ filtered unique indexes)
     - Concurrency:   RowVersion ROWVERSION on mutable aggregates
     - Lookups carry Code + NameEn/NameFa/NamePs (API stays language-neutral)
   This file is illustrative-but-real: extend per docs/02-database-schema.md.
   ============================================================================ */

SET NOCOUNT ON;
GO

/* ---------- Schemas (bounded contexts) ---------------------------------- */
IF SCHEMA_ID('org')  IS NULL EXEC('CREATE SCHEMA org');
IF SCHEMA_ID('sec')  IS NULL EXEC('CREATE SCHEMA sec');
IF SCHEMA_ID('pat')  IS NULL EXEC('CREATE SCHEMA pat');
IF SCHEMA_ID('sch')  IS NULL EXEC('CREATE SCHEMA sch');
IF SCHEMA_ID('clin') IS NULL EXEC('CREATE SCHEMA clin');
IF SCHEMA_ID('lab')  IS NULL EXEC('CREATE SCHEMA lab');
IF SCHEMA_ID('rad')  IS NULL EXEC('CREATE SCHEMA rad');
IF SCHEMA_ID('pharm')IS NULL EXEC('CREATE SCHEMA pharm');
IF SCHEMA_ID('adm')  IS NULL EXEC('CREATE SCHEMA adm');
IF SCHEMA_ID('bill') IS NULL EXEC('CREATE SCHEMA bill');
IF SCHEMA_ID('ref')  IS NULL EXEC('CREATE SCHEMA ref');
GO

/* ============================================================================
   ORG — hospitals & physical structure
   ============================================================================ */
CREATE TABLE org.Hospitals (
    Id              BIGINT IDENTITY(1,1) CONSTRAINT PK_Hospitals PRIMARY KEY,
    Code            VARCHAR(10)  NOT NULL,          -- MRN prefix, e.g. 'KBL'
    NameEn          NVARCHAR(200) NOT NULL,
    NameFa          NVARCHAR(200) NOT NULL,
    NamePs          NVARCHAR(200) NOT NULL,
    ProvinceId      BIGINT NULL,
    Phone           VARCHAR(40) NULL,
    IsActive        BIT NOT NULL CONSTRAINT DF_Hospitals_Active DEFAULT(1),
    CreatedAtUtc    DATETIME2(3) NOT NULL CONSTRAINT DF_Hospitals_Created DEFAULT SYSUTCDATETIME(),
    CreatedBy       BIGINT NULL,
    ModifiedAtUtc   DATETIME2(3) NULL,
    ModifiedBy      BIGINT NULL,
    IsDeleted       BIT NOT NULL CONSTRAINT DF_Hospitals_Del DEFAULT(0),
    DeletedAtUtc    DATETIME2(3) NULL,
    DeletedBy       BIGINT NULL,
    RowVersion      ROWVERSION
);
CREATE UNIQUE INDEX UX_Hospitals_Code ON org.Hospitals(Code) WHERE IsDeleted = 0;
GO

CREATE TABLE org.Departments (
    Id            BIGINT IDENTITY(1,1) CONSTRAINT PK_Departments PRIMARY KEY,
    HospitalId    BIGINT NOT NULL CONSTRAINT FK_Departments_Hospital REFERENCES org.Hospitals(Id),
    Code          VARCHAR(20) NOT NULL,
    NameEn        NVARCHAR(150) NOT NULL,
    NameFa        NVARCHAR(150) NOT NULL,
    NamePs        NVARCHAR(150) NOT NULL,
    IsActive      BIT NOT NULL CONSTRAINT DF_Departments_Active DEFAULT(1),
    CreatedAtUtc  DATETIME2(3) NOT NULL CONSTRAINT DF_Departments_Created DEFAULT SYSUTCDATETIME(),
    CreatedBy     BIGINT NULL, ModifiedAtUtc DATETIME2(3) NULL, ModifiedBy BIGINT NULL,
    IsDeleted     BIT NOT NULL CONSTRAINT DF_Departments_Del DEFAULT(0),
    DeletedAtUtc  DATETIME2(3) NULL, DeletedBy BIGINT NULL, RowVersion ROWVERSION
);
CREATE UNIQUE INDEX UX_Departments_Code ON org.Departments(HospitalId, Code) WHERE IsDeleted = 0;
GO

CREATE TABLE org.Wards (
    Id            BIGINT IDENTITY(1,1) CONSTRAINT PK_Wards PRIMARY KEY,
    HospitalId    BIGINT NOT NULL CONSTRAINT FK_Wards_Hospital REFERENCES org.Hospitals(Id),
    DepartmentId  BIGINT NULL CONSTRAINT FK_Wards_Dept REFERENCES org.Departments(Id),
    NameEn NVARCHAR(120) NOT NULL, NameFa NVARCHAR(120) NOT NULL, NamePs NVARCHAR(120) NOT NULL,
    Gender        TINYINT NULL,    -- 1=Male 2=Female 0=Mixed
    CreatedAtUtc  DATETIME2(3) NOT NULL CONSTRAINT DF_Wards_Created DEFAULT SYSUTCDATETIME(),
    CreatedBy BIGINT NULL, ModifiedAtUtc DATETIME2(3) NULL, ModifiedBy BIGINT NULL,
    IsDeleted BIT NOT NULL CONSTRAINT DF_Wards_Del DEFAULT(0), DeletedAtUtc DATETIME2(3) NULL,
    DeletedBy BIGINT NULL, RowVersion ROWVERSION
);
GO

CREATE TABLE org.Beds (
    Id            BIGINT IDENTITY(1,1) CONSTRAINT PK_Beds PRIMARY KEY,
    HospitalId    BIGINT NOT NULL CONSTRAINT FK_Beds_Hospital REFERENCES org.Hospitals(Id),
    WardId        BIGINT NOT NULL CONSTRAINT FK_Beds_Ward REFERENCES org.Wards(Id),
    Code          VARCHAR(20) NOT NULL,
    Status        TINYINT NOT NULL CONSTRAINT DF_Beds_Status DEFAULT(1), -- 1=Available 2=Occupied 3=Cleaning 4=OutOfService
    CreatedAtUtc  DATETIME2(3) NOT NULL CONSTRAINT DF_Beds_Created DEFAULT SYSUTCDATETIME(),
    CreatedBy BIGINT NULL, ModifiedAtUtc DATETIME2(3) NULL, ModifiedBy BIGINT NULL,
    IsDeleted BIT NOT NULL CONSTRAINT DF_Beds_Del DEFAULT(0), DeletedAtUtc DATETIME2(3) NULL,
    DeletedBy BIGINT NULL, RowVersion ROWVERSION
);
CREATE UNIQUE INDEX UX_Beds_Code ON org.Beds(HospitalId, WardId, Code) WHERE IsDeleted = 0;
GO

/* ============================================================================
   SEC — users, RBAC, sessions, audit
   ============================================================================ */
CREATE TABLE sec.Users (
    Id            BIGINT IDENTITY(1,1) CONSTRAINT PK_Users PRIMARY KEY,
    HospitalId    BIGINT NULL CONSTRAINT FK_Users_Hospital REFERENCES org.Hospitals(Id), -- NULL = Super Admin (cross-tenant)
    Username      VARCHAR(80) NOT NULL,
    PasswordHash  VARBINARY(256) NOT NULL,
    PasswordSalt  VARBINARY(128) NOT NULL,
    FullName      NVARCHAR(200) NOT NULL,
    Email         VARCHAR(160) NULL,
    Phone         VARCHAR(40) NULL,
    IsActive      BIT NOT NULL CONSTRAINT DF_Users_Active DEFAULT(1),
    IsLocked      BIT NOT NULL CONSTRAINT DF_Users_Locked DEFAULT(0),
    FailedLoginCount   INT NOT NULL CONSTRAINT DF_Users_Failed DEFAULT(0),
    PasswordChangedAtUtc DATETIME2(3) NULL,
    MustChangePassword BIT NOT NULL CONSTRAINT DF_Users_MustChange DEFAULT(1),
    PreferredLocale VARCHAR(10) NOT NULL CONSTRAINT DF_Users_Locale DEFAULT('fa-AF'),
    CreatedAtUtc  DATETIME2(3) NOT NULL CONSTRAINT DF_Users_Created DEFAULT SYSUTCDATETIME(),
    CreatedBy BIGINT NULL, ModifiedAtUtc DATETIME2(3) NULL, ModifiedBy BIGINT NULL,
    IsDeleted BIT NOT NULL CONSTRAINT DF_Users_Del DEFAULT(0), DeletedAtUtc DATETIME2(3) NULL,
    DeletedBy BIGINT NULL, RowVersion ROWVERSION
);
CREATE UNIQUE INDEX UX_Users_Username ON sec.Users(Username) WHERE IsDeleted = 0;
GO

CREATE TABLE sec.Roles (
    Id           BIGINT IDENTITY(1,1) CONSTRAINT PK_Roles PRIMARY KEY,
    HospitalId   BIGINT NULL CONSTRAINT FK_Roles_Hospital REFERENCES org.Hospitals(Id), -- NULL = system role
    Code         VARCHAR(40) NOT NULL,  -- SuperAdmin, HospitalAdmin, Doctor, Nurse, Receptionist, Pharmacist, LabTech, RadTech, Cashier
    NameEn NVARCHAR(120) NOT NULL, NameFa NVARCHAR(120) NOT NULL, NamePs NVARCHAR(120) NOT NULL,
    IsSystem     BIT NOT NULL CONSTRAINT DF_Roles_System DEFAULT(0),
    CreatedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_Roles_Created DEFAULT SYSUTCDATETIME(),
    IsDeleted    BIT NOT NULL CONSTRAINT DF_Roles_Del DEFAULT(0)
);
CREATE UNIQUE INDEX UX_Roles_Code ON sec.Roles(HospitalId, Code) WHERE IsDeleted = 0;
GO

CREATE TABLE sec.Permissions (
    Id      BIGINT IDENTITY(1,1) CONSTRAINT PK_Permissions PRIMARY KEY,
    Code    VARCHAR(80) NOT NULL,   -- e.g. 'patients.read', 'patients.write', 'lab.results.approve'
    Module  VARCHAR(40) NOT NULL,
    NameEn NVARCHAR(150) NOT NULL, NameFa NVARCHAR(150) NOT NULL, NamePs NVARCHAR(150) NOT NULL,
    CONSTRAINT UX_Permissions_Code UNIQUE(Code)
);
GO

CREATE TABLE sec.RolePermissions (
    RoleId       BIGINT NOT NULL CONSTRAINT FK_RP_Role REFERENCES sec.Roles(Id),
    PermissionId BIGINT NOT NULL CONSTRAINT FK_RP_Perm REFERENCES sec.Permissions(Id),
    CONSTRAINT PK_RolePermissions PRIMARY KEY (RoleId, PermissionId)
);
CREATE TABLE sec.UserRoles (
    UserId BIGINT NOT NULL CONSTRAINT FK_UR_User REFERENCES sec.Users(Id),
    RoleId BIGINT NOT NULL CONSTRAINT FK_UR_Role REFERENCES sec.Roles(Id),
    CONSTRAINT PK_UserRoles PRIMARY KEY (UserId, RoleId)
);
GO

CREATE TABLE sec.UserSessions (
    Id               BIGINT IDENTITY(1,1) CONSTRAINT PK_UserSessions PRIMARY KEY,
    UserId           BIGINT NOT NULL CONSTRAINT FK_Sessions_User REFERENCES sec.Users(Id),
    RefreshTokenHash VARBINARY(64) NOT NULL,
    IssuedAtUtc      DATETIME2(3) NOT NULL CONSTRAINT DF_Sessions_Issued DEFAULT SYSUTCDATETIME(),
    ExpiresAtUtc     DATETIME2(3) NOT NULL,
    RevokedAtUtc     DATETIME2(3) NULL,
    Ip               VARCHAR(45) NULL,
    Device           NVARCHAR(200) NULL
);
CREATE INDEX IX_Sessions_User ON sec.UserSessions(UserId, ExpiresAtUtc);
GO

CREATE TABLE sec.LoginHistory (
    Id          BIGINT IDENTITY(1,1) CONSTRAINT PK_LoginHistory PRIMARY KEY,
    UserId      BIGINT NULL CONSTRAINT FK_Login_User REFERENCES sec.Users(Id),
    HospitalId  BIGINT NULL,
    AtUtc       DATETIME2(3) NOT NULL CONSTRAINT DF_Login_At DEFAULT SYSUTCDATETIME(),
    Ip          VARCHAR(45) NULL,
    UserAgent   NVARCHAR(400) NULL,
    Success     BIT NOT NULL,
    FailureReason NVARCHAR(200) NULL
);
CREATE INDEX IX_LoginHistory_User ON sec.LoginHistory(UserId, AtUtc DESC);
GO

CREATE TABLE sec.PasswordHistory (
    Id           BIGINT IDENTITY(1,1) CONSTRAINT PK_PasswordHistory PRIMARY KEY,
    UserId       BIGINT NOT NULL CONSTRAINT FK_PwdHist_User REFERENCES sec.Users(Id),
    PasswordHash VARBINARY(256) NOT NULL,
    ChangedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_PwdHist_At DEFAULT SYSUTCDATETIME()
);
GO

-- Append-only audit trail (no soft delete, no updates). Consider monthly partitioning.
CREATE TABLE sec.AuditLogs (
    Id            BIGINT IDENTITY(1,1) CONSTRAINT PK_AuditLogs PRIMARY KEY,
    HospitalId    BIGINT NULL,
    UserId        BIGINT NULL,
    Action        VARCHAR(20) NOT NULL,         -- Insert | Update | Delete | SoftDelete
    EntityName    VARCHAR(120) NOT NULL,
    EntityKey     VARCHAR(60) NOT NULL,
    BeforeJson    NVARCHAR(MAX) NULL,
    AfterJson     NVARCHAR(MAX) NULL,
    CorrelationId VARCHAR(40) NULL,
    Ip            VARCHAR(45) NULL,
    AtUtc         DATETIME2(3) NOT NULL CONSTRAINT DF_Audit_At DEFAULT SYSUTCDATETIME()
);
CREATE INDEX IX_AuditLogs_Entity ON sec.AuditLogs(EntityName, EntityKey, AtUtc DESC);
CREATE INDEX IX_AuditLogs_Tenant ON sec.AuditLogs(HospitalId, AtUtc DESC);
GO

/* ============================================================================
   PAT — patients & identity (MRN is the primary identifier; National ID optional)
   ============================================================================ */
CREATE SEQUENCE pat.MrnSequence AS BIGINT START WITH 1 INCREMENT BY 1 CACHE 50;
GO

CREATE TABLE pat.Patients (
    Id               BIGINT IDENTITY(1,1) CONSTRAINT PK_Patients PRIMARY KEY,
    HospitalId       BIGINT NOT NULL CONSTRAINT FK_Patients_Hospital REFERENCES org.Hospitals(Id),
    Mrn              VARCHAR(20) NOT NULL,           -- system-generated, PRIMARY identifier
    FirstName        NVARCHAR(100) NOT NULL,
    LastName         NVARCHAR(100) NULL,
    FatherName       NVARCHAR(100) NULL,
    GrandFatherName  NVARCHAR(100) NULL,
    Gender           TINYINT NOT NULL,               -- 1=Male 2=Female 3=Other
    DateOfBirth      DATE NULL,
    EstimatedAgeYears SMALLINT NULL,                 -- used when DOB unknown
    PhonePrimary     VARCHAR(25) NULL,
    PhoneSecondary   VARCHAR(25) NULL,
    ProvinceId       BIGINT NULL,
    DistrictId       BIGINT NULL,
    AddressLine      NVARCHAR(300) NULL,
    BloodGroup       VARCHAR(3) NULL,                -- A+, O-, ...
    PreferredLocale  VARCHAR(10) NULL,
    CreatedAtUtc     DATETIME2(3) NOT NULL CONSTRAINT DF_Patients_Created DEFAULT SYSUTCDATETIME(),
    CreatedBy BIGINT NULL, ModifiedAtUtc DATETIME2(3) NULL, ModifiedBy BIGINT NULL,
    IsDeleted BIT NOT NULL CONSTRAINT DF_Patients_Del DEFAULT(0), DeletedAtUtc DATETIME2(3) NULL,
    DeletedBy BIGINT NULL, RowVersion ROWVERSION
);
CREATE UNIQUE INDEX UX_Patients_Mrn   ON pat.Patients(HospitalId, Mrn) WHERE IsDeleted = 0;
CREATE INDEX IX_Patients_Phone        ON pat.Patients(HospitalId, PhonePrimary) WHERE IsDeleted = 0;
CREATE INDEX IX_Patients_Name         ON pat.Patients(HospitalId, LastName, FirstName) WHERE IsDeleted = 0;
GO

CREATE TABLE pat.PatientIdentifiers (
    Id        BIGINT IDENTITY(1,1) CONSTRAINT PK_PatientIdentifiers PRIMARY KEY,
    HospitalId BIGINT NOT NULL,
    PatientId BIGINT NOT NULL CONSTRAINT FK_PatIds_Patient REFERENCES pat.Patients(Id),
    IdType    TINYINT NOT NULL,        -- 1=Tazkira(NationalID) 2=Passport 3=Other 9=None
    IdValue   VARCHAR(60) NULL,
    IssuingAuthority NVARCHAR(120) NULL,
    ExpiryDate DATE NULL,
    IsDeleted BIT NOT NULL CONSTRAINT DF_PatIds_Del DEFAULT(0)
);
CREATE INDEX IX_PatIds_Lookup ON pat.PatientIdentifiers(IdType, IdValue) WHERE IsDeleted = 0;
GO

CREATE TABLE pat.Allergies (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_Allergies PRIMARY KEY,
    Code VARCHAR(40) NOT NULL,
    NameEn NVARCHAR(150) NOT NULL, NameFa NVARCHAR(150) NOT NULL, NamePs NVARCHAR(150) NOT NULL
);
CREATE TABLE pat.PatientAllergies (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_PatientAllergies PRIMARY KEY,
    HospitalId BIGINT NOT NULL,
    PatientId BIGINT NOT NULL CONSTRAINT FK_PatAllergy_Patient REFERENCES pat.Patients(Id),
    AllergyId BIGINT NULL CONSTRAINT FK_PatAllergy_Allergy REFERENCES pat.Allergies(Id),
    FreeText  NVARCHAR(200) NULL,
    Severity  TINYINT NULL,        -- 1=Mild 2=Moderate 3=Severe
    NotedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_PatAllergy_At DEFAULT SYSUTCDATETIME(),
    IsDeleted BIT NOT NULL CONSTRAINT DF_PatAllergy_Del DEFAULT(0)
);
GO

CREATE TABLE pat.PatientAttachments (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_PatientAttachments PRIMARY KEY,
    HospitalId BIGINT NOT NULL,
    PatientId BIGINT NOT NULL CONSTRAINT FK_PatAtt_Patient REFERENCES pat.Patients(Id),
    FileName NVARCHAR(260) NOT NULL,
    ContentType VARCHAR(120) NOT NULL,
    StorageKey VARCHAR(400) NOT NULL,   -- object-storage reference, not the blob
    SizeBytes BIGINT NOT NULL,
    Category VARCHAR(40) NULL,          -- scanned-id, consent, lab-doc, ...
    CreatedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_PatAtt_Created DEFAULT SYSUTCDATETIME(),
    CreatedBy BIGINT NULL,
    IsDeleted BIT NOT NULL CONSTRAINT DF_PatAtt_Del DEFAULT(0)
);
GO

/* ============================================================================
   SCH — appointments, schedules, queue
   ============================================================================ */
CREATE TABLE sch.Appointments (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_Appointments PRIMARY KEY,
    HospitalId BIGINT NOT NULL CONSTRAINT FK_Appt_Hospital REFERENCES org.Hospitals(Id),
    PatientId  BIGINT NOT NULL CONSTRAINT FK_Appt_Patient REFERENCES pat.Patients(Id),
    DoctorId   BIGINT NOT NULL CONSTRAINT FK_Appt_Doctor REFERENCES sec.Users(Id),
    DepartmentId BIGINT NULL CONSTRAINT FK_Appt_Dept REFERENCES org.Departments(Id),
    ScheduledStartUtc DATETIME2(3) NOT NULL,
    ScheduledEndUtc   DATETIME2(3) NOT NULL,
    Status   TINYINT NOT NULL CONSTRAINT DF_Appt_Status DEFAULT(1), -- 1=Booked 2=CheckedIn 3=InProgress 4=Completed 5=Cancelled 6=NoShow
    Reason   NVARCHAR(300) NULL,
    CreatedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_Appt_Created DEFAULT SYSUTCDATETIME(),
    CreatedBy BIGINT NULL, ModifiedAtUtc DATETIME2(3) NULL, ModifiedBy BIGINT NULL,
    IsDeleted BIT NOT NULL CONSTRAINT DF_Appt_Del DEFAULT(0), DeletedAtUtc DATETIME2(3) NULL,
    DeletedBy BIGINT NULL, RowVersion ROWVERSION
);
CREATE INDEX IX_Appt_DoctorDay ON sch.Appointments(HospitalId, DoctorId, ScheduledStartUtc) WHERE IsDeleted = 0;
CREATE INDEX IX_Appt_PatientDay ON sch.Appointments(HospitalId, PatientId, ScheduledStartUtc) WHERE IsDeleted = 0;
GO

CREATE TABLE sch.QueueTickets (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_QueueTickets PRIMARY KEY,
    HospitalId BIGINT NOT NULL,
    DepartmentId BIGINT NULL,
    PatientId BIGINT NULL CONSTRAINT FK_Queue_Patient REFERENCES pat.Patients(Id),
    TicketNumber VARCHAR(15) NOT NULL,
    IssuedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_Queue_At DEFAULT SYSUTCDATETIME(),
    Status TINYINT NOT NULL CONSTRAINT DF_Queue_Status DEFAULT(1), -- 1=Waiting 2=Called 3=Served 4=Skipped
    CalledAtUtc DATETIME2(3) NULL
);
GO

/* ============================================================================
   CLIN — encounters, diagnoses, prescriptions, notes, vitals
   ============================================================================ */
CREATE TABLE clin.Encounters (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_Encounters PRIMARY KEY,
    HospitalId BIGINT NOT NULL CONSTRAINT FK_Enc_Hospital REFERENCES org.Hospitals(Id),
    PatientId  BIGINT NOT NULL CONSTRAINT FK_Enc_Patient REFERENCES pat.Patients(Id),
    DoctorId   BIGINT NOT NULL CONSTRAINT FK_Enc_Doctor REFERENCES sec.Users(Id),
    AppointmentId BIGINT NULL CONSTRAINT FK_Enc_Appt REFERENCES sch.Appointments(Id),
    EncounterType TINYINT NOT NULL,   -- 1=OPD 2=IPD 3=Emergency
    StartedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_Enc_Started DEFAULT SYSUTCDATETIME(),
    EndedAtUtc DATETIME2(3) NULL,
    ChiefComplaint NVARCHAR(500) NULL,
    Status TINYINT NOT NULL CONSTRAINT DF_Enc_Status DEFAULT(1), -- 1=Open 2=Closed
    CreatedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_Enc_Created DEFAULT SYSUTCDATETIME(),
    CreatedBy BIGINT NULL, ModifiedAtUtc DATETIME2(3) NULL, ModifiedBy BIGINT NULL,
    IsDeleted BIT NOT NULL CONSTRAINT DF_Enc_Del DEFAULT(0), DeletedAtUtc DATETIME2(3) NULL,
    DeletedBy BIGINT NULL, RowVersion ROWVERSION
);
CREATE INDEX IX_Enc_PatientDate ON clin.Encounters(HospitalId, PatientId, StartedAtUtc DESC) WHERE IsDeleted = 0;
GO

CREATE TABLE clin.Diagnoses (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_Diagnoses PRIMARY KEY,
    HospitalId BIGINT NOT NULL,
    EncounterId BIGINT NOT NULL CONSTRAINT FK_Diag_Enc REFERENCES clin.Encounters(Id),
    Icd10Code VARCHAR(10) NULL,
    DiagnosisText NVARCHAR(400) NOT NULL,
    DiagnosisType TINYINT NOT NULL CONSTRAINT DF_Diag_Type DEFAULT(1), -- 1=Provisional 2=Final 3=Differential
    CreatedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_Diag_Created DEFAULT SYSUTCDATETIME(),
    CreatedBy BIGINT NULL,
    IsDeleted BIT NOT NULL CONSTRAINT DF_Diag_Del DEFAULT(0)
);
GO

CREATE TABLE clin.VitalSigns (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_VitalSigns PRIMARY KEY,
    HospitalId BIGINT NOT NULL,
    EncounterId BIGINT NOT NULL CONSTRAINT FK_Vitals_Enc REFERENCES clin.Encounters(Id),
    RecordedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_Vitals_At DEFAULT SYSUTCDATETIME(),
    TemperatureC DECIMAL(4,1) NULL, Pulse INT NULL, RespRate INT NULL,
    SystolicBp INT NULL, DiastolicBp INT NULL, SpO2 INT NULL,
    WeightKg DECIMAL(5,2) NULL, HeightCm DECIMAL(5,1) NULL,
    RecordedBy BIGINT NULL
);
GO

CREATE TABLE clin.Prescriptions (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_Prescriptions PRIMARY KEY,
    HospitalId BIGINT NOT NULL,
    EncounterId BIGINT NOT NULL CONSTRAINT FK_Presc_Enc REFERENCES clin.Encounters(Id),
    PatientId BIGINT NOT NULL CONSTRAINT FK_Presc_Patient REFERENCES pat.Patients(Id),
    PrescribedBy BIGINT NOT NULL CONSTRAINT FK_Presc_Doctor REFERENCES sec.Users(Id),
    CreatedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_Presc_Created DEFAULT SYSUTCDATETIME(),
    Status TINYINT NOT NULL CONSTRAINT DF_Presc_Status DEFAULT(1), -- 1=Active 2=Dispensed 3=Cancelled
    IsDeleted BIT NOT NULL CONSTRAINT DF_Presc_Del DEFAULT(0), RowVersion ROWVERSION
);
CREATE TABLE clin.PrescriptionItems (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_PrescriptionItems PRIMARY KEY,
    PrescriptionId BIGINT NOT NULL CONSTRAINT FK_PItem_Presc REFERENCES clin.Prescriptions(Id),
    MedicationId BIGINT NULL,
    MedicationText NVARCHAR(200) NULL,
    Dose NVARCHAR(60) NULL, Frequency NVARCHAR(60) NULL, DurationDays INT NULL,
    Instructions NVARCHAR(300) NULL, Quantity DECIMAL(9,2) NULL
);
GO

CREATE TABLE clin.ClinicalNotes (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_ClinicalNotes PRIMARY KEY,
    HospitalId BIGINT NOT NULL,
    EncounterId BIGINT NOT NULL CONSTRAINT FK_Note_Enc REFERENCES clin.Encounters(Id),
    NoteType TINYINT NOT NULL CONSTRAINT DF_Note_Type DEFAULT(1), -- 1=Progress 2=Nursing 3=FollowUp
    Body NVARCHAR(MAX) NOT NULL,
    CreatedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_Note_Created DEFAULT SYSUTCDATETIME(),
    CreatedBy BIGINT NULL,
    IsDeleted BIT NOT NULL CONSTRAINT DF_Note_Del DEFAULT(0)
);
GO

/* ============================================================================
   LAB — catalog, orders, samples, results (with approval)
   ============================================================================ */
CREATE TABLE lab.LabTests (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_LabTests PRIMARY KEY,
    HospitalId BIGINT NULL,
    Code VARCHAR(30) NOT NULL,
    NameEn NVARCHAR(150) NOT NULL, NameFa NVARCHAR(150) NOT NULL, NamePs NVARCHAR(150) NOT NULL,
    Specimen NVARCHAR(60) NULL, Unit NVARCHAR(30) NULL,
    RefRangeLow DECIMAL(12,3) NULL, RefRangeHigh DECIMAL(12,3) NULL,
    Price DECIMAL(12,2) NULL,
    IsActive BIT NOT NULL CONSTRAINT DF_LabTests_Active DEFAULT(1)
);
CREATE TABLE lab.LabOrders (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_LabOrders PRIMARY KEY,
    HospitalId BIGINT NOT NULL,
    EncounterId BIGINT NULL CONSTRAINT FK_LabOrd_Enc REFERENCES clin.Encounters(Id),
    PatientId BIGINT NOT NULL CONSTRAINT FK_LabOrd_Patient REFERENCES pat.Patients(Id),
    OrderedBy BIGINT NOT NULL,
    OrderedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_LabOrd_At DEFAULT SYSUTCDATETIME(),
    Status TINYINT NOT NULL CONSTRAINT DF_LabOrd_Status DEFAULT(1), -- 1=Requested 2=Collected 3=InProgress 4=Resulted 5=Approved 6=Cancelled
    Priority TINYINT NOT NULL CONSTRAINT DF_LabOrd_Prio DEFAULT(2), -- 1=Stat 2=Routine
    IsDeleted BIT NOT NULL CONSTRAINT DF_LabOrd_Del DEFAULT(0), RowVersion ROWVERSION
);
CREATE INDEX IX_LabOrders_Status ON lab.LabOrders(HospitalId, Status, OrderedAtUtc DESC) WHERE IsDeleted = 0;
CREATE TABLE lab.LabOrderItems (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_LabOrderItems PRIMARY KEY,
    LabOrderId BIGINT NOT NULL CONSTRAINT FK_LabItem_Order REFERENCES lab.LabOrders(Id),
    LabTestId BIGINT NOT NULL CONSTRAINT FK_LabItem_Test REFERENCES lab.LabTests(Id),
    Status TINYINT NOT NULL CONSTRAINT DF_LabItem_Status DEFAULT(1)
);
CREATE TABLE lab.LabSamples (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_LabSamples PRIMARY KEY,
    LabOrderItemId BIGINT NOT NULL CONSTRAINT FK_Sample_Item REFERENCES lab.LabOrderItems(Id),
    Barcode VARCHAR(40) NOT NULL,
    CollectedAtUtc DATETIME2(3) NULL, CollectedBy BIGINT NULL,
    ReceivedAtUtc DATETIME2(3) NULL
);
CREATE UNIQUE INDEX UX_LabSamples_Barcode ON lab.LabSamples(Barcode);
CREATE TABLE lab.LabResults (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_LabResults PRIMARY KEY,
    LabOrderItemId BIGINT NOT NULL CONSTRAINT FK_Result_Item REFERENCES lab.LabOrderItems(Id),
    ValueNumeric DECIMAL(14,4) NULL, ValueText NVARCHAR(400) NULL,
    Flag TINYINT NULL,  -- 1=Low 2=Normal 3=High 4=Critical
    EnteredBy BIGINT NULL, EnteredAtUtc DATETIME2(3) NULL,
    ApprovedBy BIGINT NULL, ApprovedAtUtc DATETIME2(3) NULL,
    IsDeleted BIT NOT NULL CONSTRAINT DF_Result_Del DEFAULT(0), RowVersion ROWVERSION
);
GO

/* ============================================================================
   RAD — radiology orders, reports, images
   ============================================================================ */
CREATE TABLE rad.RadiologyProcedures (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_RadProcedures PRIMARY KEY,
    HospitalId BIGINT NULL, Code VARCHAR(30) NOT NULL,
    NameEn NVARCHAR(150) NOT NULL, NameFa NVARCHAR(150) NOT NULL, NamePs NVARCHAR(150) NOT NULL,
    Modality VARCHAR(20) NULL, Price DECIMAL(12,2) NULL,
    IsActive BIT NOT NULL CONSTRAINT DF_RadProc_Active DEFAULT(1)
);
CREATE TABLE rad.RadiologyOrders (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_RadOrders PRIMARY KEY,
    HospitalId BIGINT NOT NULL,
    EncounterId BIGINT NULL CONSTRAINT FK_RadOrd_Enc REFERENCES clin.Encounters(Id),
    PatientId BIGINT NOT NULL CONSTRAINT FK_RadOrd_Patient REFERENCES pat.Patients(Id),
    ProcedureId BIGINT NOT NULL CONSTRAINT FK_RadOrd_Proc REFERENCES rad.RadiologyProcedures(Id),
    OrderedBy BIGINT NOT NULL, OrderedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_RadOrd_At DEFAULT SYSUTCDATETIME(),
    Status TINYINT NOT NULL CONSTRAINT DF_RadOrd_Status DEFAULT(1), -- 1=Requested 2=Scheduled 3=Performed 4=Reported 5=Cancelled
    IsDeleted BIT NOT NULL CONSTRAINT DF_RadOrd_Del DEFAULT(0), RowVersion ROWVERSION
);
CREATE TABLE rad.RadiologyReports (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_RadReports PRIMARY KEY,
    RadiologyOrderId BIGINT NOT NULL CONSTRAINT FK_RadRep_Order REFERENCES rad.RadiologyOrders(Id),
    Findings NVARCHAR(MAX) NULL, Impression NVARCHAR(MAX) NULL,
    ReportedBy BIGINT NULL, ReportedAtUtc DATETIME2(3) NULL,
    ApprovedBy BIGINT NULL, ApprovedAtUtc DATETIME2(3) NULL
);
CREATE TABLE rad.RadiologyImages (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_RadImages PRIMARY KEY,
    RadiologyOrderId BIGINT NOT NULL CONSTRAINT FK_RadImg_Order REFERENCES rad.RadiologyOrders(Id),
    StorageKey VARCHAR(400) NOT NULL, ContentType VARCHAR(120) NOT NULL, SizeBytes BIGINT NOT NULL,
    CreatedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_RadImg_Created DEFAULT SYSUTCDATETIME()
);
GO

/* ============================================================================
   PHARM — medications, stock, dispensing, movements
   ============================================================================ */
CREATE TABLE pharm.Medications (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_Medications PRIMARY KEY,
    HospitalId BIGINT NULL, Code VARCHAR(30) NOT NULL,
    NameEn NVARCHAR(200) NOT NULL, NameFa NVARCHAR(200) NOT NULL, NamePs NVARCHAR(200) NOT NULL,
    Form NVARCHAR(60) NULL, Strength NVARCHAR(60) NULL, Unit NVARCHAR(30) NULL,
    ReorderLevel DECIMAL(12,2) NOT NULL CONSTRAINT DF_Med_Reorder DEFAULT(0),
    Price DECIMAL(12,2) NULL, IsActive BIT NOT NULL CONSTRAINT DF_Med_Active DEFAULT(1)
);
CREATE TABLE pharm.StockBatches (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_StockBatches PRIMARY KEY,
    HospitalId BIGINT NOT NULL,
    MedicationId BIGINT NOT NULL CONSTRAINT FK_Batch_Med REFERENCES pharm.Medications(Id),
    BatchNumber VARCHAR(60) NOT NULL, ExpiryDate DATE NULL,
    QuantityReceived DECIMAL(12,2) NOT NULL, QuantityOnHand DECIMAL(12,2) NOT NULL,
    ReceivedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_Batch_At DEFAULT SYSUTCDATETIME()
);
CREATE INDEX IX_StockBatches_Med ON pharm.StockBatches(HospitalId, MedicationId, ExpiryDate);
CREATE TABLE pharm.DispenseRecords (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_DispenseRecords PRIMARY KEY,
    HospitalId BIGINT NOT NULL,
    PrescriptionItemId BIGINT NULL CONSTRAINT FK_Disp_Item REFERENCES clin.PrescriptionItems(Id),
    MedicationId BIGINT NOT NULL CONSTRAINT FK_Disp_Med REFERENCES pharm.Medications(Id),
    BatchId BIGINT NULL CONSTRAINT FK_Disp_Batch REFERENCES pharm.StockBatches(Id),
    Quantity DECIMAL(12,2) NOT NULL,
    DispensedBy BIGINT NOT NULL, DispensedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_Disp_At DEFAULT SYSUTCDATETIME()
);
CREATE TABLE pharm.StockMovements (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_StockMovements PRIMARY KEY,
    HospitalId BIGINT NOT NULL,
    MedicationId BIGINT NOT NULL, BatchId BIGINT NULL,
    MovementType TINYINT NOT NULL,  -- 1=Receipt 2=Dispense 3=Adjustment 4=Return 5=Expiry
    Quantity DECIMAL(12,2) NOT NULL, AtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_Move_At DEFAULT SYSUTCDATETIME(),
    PerformedBy BIGINT NULL, Note NVARCHAR(200) NULL
);
GO

/* ============================================================================
   ADM — admissions, bed assignments, discharge
   ============================================================================ */
CREATE TABLE adm.Admissions (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_Admissions PRIMARY KEY,
    HospitalId BIGINT NOT NULL,
    PatientId BIGINT NOT NULL CONSTRAINT FK_Adm_Patient REFERENCES pat.Patients(Id),
    WardId BIGINT NULL CONSTRAINT FK_Adm_Ward REFERENCES org.Wards(Id),
    AdmittingDoctorId BIGINT NULL CONSTRAINT FK_Adm_Doctor REFERENCES sec.Users(Id),
    AdmittedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_Adm_At DEFAULT SYSUTCDATETIME(),
    Status TINYINT NOT NULL CONSTRAINT DF_Adm_Status DEFAULT(1), -- 1=Admitted 2=Discharged 3=Transferred
    Reason NVARCHAR(400) NULL,
    IsDeleted BIT NOT NULL CONSTRAINT DF_Adm_Del DEFAULT(0), RowVersion ROWVERSION
);
CREATE TABLE adm.BedAssignments (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_BedAssignments PRIMARY KEY,
    AdmissionId BIGINT NOT NULL CONSTRAINT FK_BedAsg_Adm REFERENCES adm.Admissions(Id),
    BedId BIGINT NOT NULL CONSTRAINT FK_BedAsg_Bed REFERENCES org.Beds(Id),
    FromUtc DATETIME2(3) NOT NULL CONSTRAINT DF_BedAsg_From DEFAULT SYSUTCDATETIME(),
    ToUtc DATETIME2(3) NULL
);
CREATE TABLE adm.Discharges (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_Discharges PRIMARY KEY,
    AdmissionId BIGINT NOT NULL CONSTRAINT FK_Disch_Adm REFERENCES adm.Admissions(Id),
    DischargedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_Disch_At DEFAULT SYSUTCDATETIME(),
    DischargeType TINYINT NULL,   -- 1=Routine 2=AgainstAdvice 3=Referred 4=Deceased
    Summary NVARCHAR(MAX) NULL, DischargedBy BIGINT NULL
);
GO

/* ============================================================================
   BILL — services, invoices, payments
   ============================================================================ */
CREATE TABLE bill.Services (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_Services PRIMARY KEY,
    HospitalId BIGINT NULL, Code VARCHAR(30) NOT NULL,
    NameEn NVARCHAR(200) NOT NULL, NameFa NVARCHAR(200) NOT NULL, NamePs NVARCHAR(200) NOT NULL,
    Category VARCHAR(40) NULL, UnitPrice DECIMAL(12,2) NOT NULL,
    IsActive BIT NOT NULL CONSTRAINT DF_Svc_Active DEFAULT(1)
);
CREATE TABLE bill.Invoices (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_Invoices PRIMARY KEY,
    HospitalId BIGINT NOT NULL,
    PatientId BIGINT NOT NULL CONSTRAINT FK_Inv_Patient REFERENCES pat.Patients(Id),
    EncounterId BIGINT NULL CONSTRAINT FK_Inv_Enc REFERENCES clin.Encounters(Id),
    InvoiceNumber VARCHAR(25) NOT NULL,
    IssuedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_Inv_At DEFAULT SYSUTCDATETIME(),
    Currency CHAR(3) NOT NULL CONSTRAINT DF_Inv_Currency DEFAULT('AFN'),
    TotalAmount DECIMAL(14,2) NOT NULL CONSTRAINT DF_Inv_Total DEFAULT(0),
    PaidAmount DECIMAL(14,2) NOT NULL CONSTRAINT DF_Inv_Paid DEFAULT(0),
    Status TINYINT NOT NULL CONSTRAINT DF_Inv_Status DEFAULT(1), -- 1=Draft 2=Issued 3=PartiallyPaid 4=Paid 5=Cancelled
    IsDeleted BIT NOT NULL CONSTRAINT DF_Inv_Del DEFAULT(0), RowVersion ROWVERSION
);
CREATE UNIQUE INDEX UX_Invoices_Number ON bill.Invoices(HospitalId, InvoiceNumber) WHERE IsDeleted = 0;
CREATE TABLE bill.InvoiceLines (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_InvoiceLines PRIMARY KEY,
    InvoiceId BIGINT NOT NULL CONSTRAINT FK_InvLine_Inv REFERENCES bill.Invoices(Id),
    ServiceId BIGINT NULL CONSTRAINT FK_InvLine_Svc REFERENCES bill.Services(Id),
    Description NVARCHAR(300) NULL,
    Quantity DECIMAL(12,2) NOT NULL CONSTRAINT DF_InvLine_Qty DEFAULT(1),
    UnitPrice DECIMAL(12,2) NOT NULL, LineTotal DECIMAL(14,2) NOT NULL
);
CREATE TABLE bill.Payments (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_Payments PRIMARY KEY,
    HospitalId BIGINT NOT NULL,
    InvoiceId BIGINT NOT NULL CONSTRAINT FK_Pay_Inv REFERENCES bill.Invoices(Id),
    Amount DECIMAL(14,2) NOT NULL,
    Method TINYINT NOT NULL,  -- 1=Cash 2=Card 3=MobileMoney 4=Waiver
    PaidAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_Pay_At DEFAULT SYSUTCDATETIME(),
    ReceivedBy BIGINT NULL
);
GO

/* ============================================================================
   REF — reference / lookup data (localized)
   ============================================================================ */
CREATE TABLE ref.Provinces (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_Provinces PRIMARY KEY,
    Code VARCHAR(10) NOT NULL,
    NameEn NVARCHAR(120) NOT NULL, NameFa NVARCHAR(120) NOT NULL, NamePs NVARCHAR(120) NOT NULL
);
CREATE TABLE ref.Districts (
    Id BIGINT IDENTITY(1,1) CONSTRAINT PK_Districts PRIMARY KEY,
    ProvinceId BIGINT NOT NULL CONSTRAINT FK_District_Province REFERENCES ref.Provinces(Id),
    NameEn NVARCHAR(120) NOT NULL, NameFa NVARCHAR(120) NOT NULL, NamePs NVARCHAR(120) NOT NULL
);
CREATE TABLE ref.Icd10 (
    Code VARCHAR(10) NOT NULL CONSTRAINT PK_Icd10 PRIMARY KEY,
    TitleEn NVARCHAR(400) NOT NULL, TitleFa NVARCHAR(400) NULL, TitlePs NVARCHAR(400) NULL
);
GO

/* ============================================================================
   Seed: system roles & permission codes (illustrative subset)
   ============================================================================ */
INSERT INTO sec.Roles (HospitalId, Code, NameEn, NameFa, NamePs, IsSystem) VALUES
 (NULL,'SuperAdmin',      N'Super Administrator', N'مدیر کل سیستم',    N'لوی مدیر',        1),
 (NULL,'HospitalAdmin',   N'Hospital Administrator',N'مدیر شفاخانه',   N'د روغتون مدیر',  1),
 (NULL,'Doctor',          N'Doctor',              N'داکتر',           N'ډاکټر',          1),
 (NULL,'Nurse',           N'Nurse',               N'نرس',             N'نرس',            1),
 (NULL,'Receptionist',    N'Receptionist',        N'پذیرش',           N'استقبال',        1),
 (NULL,'Pharmacist',      N'Pharmacist',          N'دواساز',          N'درمل پلورونکی',  1),
 (NULL,'LabTech',         N'Laboratory Technician',N'تخنیکر لابراتوار',N'د لابراتوار تخنیکر',1),
 (NULL,'RadTech',         N'Radiology Technician', N'تخنیکر رادیولوژی',N'د رادیولوژۍ تخنیکر',1),
 (NULL,'Cashier',         N'Cashier',             N'صراف',            N'تحویلدار',       1);
GO

INSERT INTO sec.Permissions (Code, Module, NameEn, NameFa, NamePs) VALUES
 ('dashboard.view','Dashboard', N'View Dashboard', N'مشاهده داشبورد', N'د ډشبورډ کتنه'),
 ('patients.read','Patients', N'View Patients', N'مشاهده مریضان', N'د ناروغانو کتنه'),
 ('patients.write','Patients', N'Manage Patients', N'مدیریت مریضان', N'د ناروغانو مدیریت'),
 ('appointments.manage','Appointments', N'Manage Appointments', N'مدیریت نوبت‌ها', N'د نوبتونو مدیریت'),
 ('clinical.write','Clinical', N'Clinical Documentation', N'مستندسازی کلینیکی', N'کلینیکي مستندات'),
 ('lab.results.enter','Laboratory', N'Enter Lab Results', N'ثبت نتایج لابراتوار', N'د لابراتوار پایلې'),
 ('lab.results.approve','Laboratory', N'Approve Lab Results', N'تایید نتایج لابراتوار', N'د پایلو تصویب'),
 ('radiology.report','Radiology', N'Radiology Reporting', N'گزارش رادیولوژی', N'د رادیولوژۍ راپور'),
 ('pharmacy.dispense','Pharmacy', N'Dispense Medication', N'توزیع دارو', N'د درملو ویش'),
 ('pharmacy.inventory','Pharmacy', N'Manage Inventory', N'مدیریت انبار', N'د ګدام مدیریت'),
 ('admission.manage','Admission', N'Manage Admissions', N'مدیریت بستری', N'د بستر مدیریت'),
 ('billing.manage','Billing', N'Manage Billing', N'مدیریت صورتحساب', N'د بیلونو مدیریت'),
 ('reports.view','Reporting', N'View Reports', N'مشاهده گزارش‌ها', N'د راپورونو کتنه'),
 ('admin.users','Administration', N'Manage Users & Roles', N'مدیریت کاربران و نقش‌ها', N'د کاروونکو مدیریت'),
 ('audit.view','Administration', N'View Audit Trail', N'مشاهده سوابق', N'د پلټنې کتنه');
GO
