# 07 — Navigation & User Flows

## 1. Information architecture (module map)

```
SHBYS
├── Dashboard                 (KPIs, alerts, today at a glance)
├── Patients                  list · register · profile (history/allergies/dx/attachments/visits)
├── Appointments              calendar · book · queue · status board
├── Clinical                  encounter workspace (vitals · dx · Rx · notes · follow-up)
├── Laboratory                worklist · sample tracking · result entry · approval
├── Radiology                 worklist · imaging · report · images
├── Pharmacy                  dispense · inventory · low-stock alerts · stock movements
├── Admissions (IPD)          admit · bed/ward board · transfer · discharge
├── Billing                   invoices · payments · daily cash · financial reports
├── Reports                   operational · clinical · financial (PDF/Excel export)
└── Administration            users · roles & permissions · audit trail · sessions · hospitals
```

## 2. Role-based navigation (what each role sees first)

| Role | Landing | Primary nav items |
|---|---|---|
| Super Admin | Admin overview | Hospitals, Users, Roles, Audit, all modules |
| Hospital Admin | Dashboard | Dashboard, Reports, Users, Audit, all clinical modules (read) |
| Doctor | Today's patients | Dashboard, Appointments, Clinical, Lab/Rad results, Patients |
| Nurse | Ward / queue | Dashboard, Appointments, Vitals/Notes, Admissions, Patients |
| Receptionist | Register / queue | Patients, Appointments, Queue, Billing (create) |
| Pharmacist | Dispense queue | Pharmacy (dispense, inventory, alerts), Patients (read) |
| Lab Technician | Lab worklist | Laboratory, Patients (read) |
| Radiology Tech | Rad worklist | Radiology, Patients (read) |
| Cashier | Billing | Billing, Payments, Daily cash report |

The sidebar is **filtered by permissions** — users never see items they can't use.

## 3. Primary user flows

### 3.1 Register a patient (Receptionist) — minimal clicks
```
Patients ▸ "Register new patient"
  → Form (name + father name, gender, age/DOB, phone) — ID is OPTIONAL
      • Identity section: choose Tazkira / Passport / Other / None
  → Save  → system generates MRN  → land on patient profile with MRN shown large
  (Duplicate guard: phone/name match → "Possible existing patient" suggestions before save)
```

### 3.2 Find a patient (everyone)
```
Global search box (Topbar) → type MRN | Tazkira | Passport | phone | name
  → ranked results (MRN exact first) → open profile
```

### 3.3 Outpatient visit (Doctor)
```
Appointments / Today ▸ patient → "Start encounter"
  → Encounter workspace:
       Vitals → Chief complaint → Diagnosis (ICD-10 search) → Prescription
       → optional Lab/Radiology orders → Clinical note → Follow-up plan
  → "Complete visit" (encounter closed; orders dispatched to Lab/Rad/Pharmacy worklists)
```

### 3.4 Laboratory (Lab Tech → Doctor)
```
Lab worklist (Requested) → collect sample (barcode) → mark Collected
  → enter results → submit for approval
  → Approver (Doctor/senior) reviews → Approve → result visible on patient chart + flagged if abnormal
```

### 3.5 Pharmacy dispensing (Pharmacist)
```
Dispense queue (active prescriptions) → select prescription
  → pick batch (FEFO: first-expiry-first-out) → dispense
  → stock decremented, StockMovement recorded, low-stock alert if below reorder level
```

### 3.6 Admission → discharge (Nurse/Doctor)
```
Admit patient → assign ward + bed (bed board shows availability)
  → inpatient stay (vitals, notes, orders) → transfer bed if needed
  → Discharge (summary, type) → bed released → final invoice
```

### 3.7 Billing (Cashier)
```
Patient/encounter → generate invoice (services auto-pulled from orders)
  → take payment (cash/card/mobile) → receipt (PDF, localized)
  → daily cash reconciliation report
```

## 4. Navigation patterns

- **Topbar (always):** brand · global patient search · **language switcher** · notifications · user menu.
- **Sidebar:** grouped modules, icons + labels, active-route highlight; collapses to an icon rail
  on tablet and a temporary drawer on mobile. Anchored **right in RTL**, left in LTR.
- **Breadcrumbs** on deep pages; **PageHeader** carries the single primary action (one obvious CTA).
- **Keyboard:** `/` focuses global search; module shortcuts for power users (receptionists).

## 5. Empty / error / loading states

Every list and detail page defines: skeleton **loading**, friendly **empty** state with the next
action, and a localized **error** state with retry — so non-technical users are never stranded.
