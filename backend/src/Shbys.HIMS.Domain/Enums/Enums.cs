namespace Shbys.HIMS.Domain.Enums;

public enum Gender : byte { Male = 1, Female = 2, Other = 3 }

/// <summary>Patient identity document type. National ID (Tazkira) is NOT mandatory.</summary>
public enum IdentifierType : byte { NationalId = 1, Passport = 2, Other = 3, None = 9 }

public enum AppointmentStatus : byte
{
    Booked = 1, CheckedIn = 2, InProgress = 3, Completed = 4, Cancelled = 5, NoShow = 6
}

public enum EncounterType : byte { Outpatient = 1, Inpatient = 2, Emergency = 3 }
public enum EncounterStatus : byte { Open = 1, Closed = 2 }

public enum LabOrderStatus : byte
{
    Requested = 1, Collected = 2, InProgress = 3, Resulted = 4, Approved = 5, Cancelled = 6
}

public enum ResultFlag : byte { Low = 1, Normal = 2, High = 3, Critical = 4 }

public enum BedStatus : byte { Available = 1, Occupied = 2, Cleaning = 3, OutOfService = 4 }

public enum AdmissionStatus : byte { Admitted = 1, Discharged = 2, Transferred = 3 }

public enum InvoiceStatus : byte { Draft = 1, Issued = 2, PartiallyPaid = 3, Paid = 4, Cancelled = 5 }

public enum PaymentMethod : byte { Cash = 1, Card = 2, MobileMoney = 3, Waiver = 4 }

public enum AuditAction : byte { Insert = 1, Update = 2, Delete = 3, SoftDelete = 4 }
