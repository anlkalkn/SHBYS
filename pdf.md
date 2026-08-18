# SHBYS — Afghan Hospital Information Management System

### Enterprise Healthcare Software, Built for the People Who Use It

---

## 1. Executive Summary

**SHBYS** is a modern, enterprise-grade **Hospital Information Management System (HIMS)**
designed for single- and multi-hospital healthcare networks. It unifies every stage of the
patient journey — registration, appointments, clinical encounters, laboratory, radiology,
pharmacy, admissions, and billing — into one fast, reliable, and secure platform.

SHBYS was engineered around a simple truth: **the people who run hospitals are not IT experts.**
Every screen, workflow, and default is optimized for speed, clarity, and confidence, so that
doctors, nurses, receptionists, and pharmacists can focus on patients — not on software.

> **Three languages, native experience:** Dari, Pashto, and English — with full **right-to-left
> (RTL)** and left-to-right (LTR) support and instant, no-reload language switching.

**Why SHBYS stands out:**

- 🔐 **Patient privacy first** — data protection is designed into the core, not bolted on.
- 🏥 **Deploy anywhere** — keep your data **fully on-premise (local)** or run it in the **cloud** —
  it's a configuration choice, not a rebuild.
- 🌍 **Truly multilingual** — a genuinely native experience in Dari, Pashto, and English.
- 👨‍⚕️ **Optional secure push sign-in for doctors** — an extra, opt-in layer of protection for
  clinical accounts.
- 📊 **One platform, every department** — no data silos, no double entry, full traceability.

---

## 2. The Problem We Solve

Hospitals often run on a patchwork of paper records, spreadsheets, and disconnected tools. The
result is lost patient histories, duplicated registrations, medication errors, slow billing, and
no reliable audit trail. Staff with limited technical experience are asked to operate complex,
foreign-language systems that were never designed for their context.

**SHBYS replaces that patchwork with a single, coherent system** that is:

- **Simple** — minimal clicks, forgiving forms, one obvious action per screen.
- **Localized** — designed in the user's own language and reading direction from day one.
- **Trustworthy** — every critical action is recorded, attributable, and reversible-by-audit.
- **Flexible** — adapts to a small clinic or a national multi-hospital network.

---

## 3. Highlighted Capabilities

### 3.1 Patient Privacy at the Core 🔐

Patient confidentiality is the product's founding principle — protected at every layer:

- **Role- and permission-based access control (RBAC).** Users only ever see and do what their
  role allows. A cashier cannot open a clinical chart; a lab technician cannot edit billing.
  Permissions are the unit of authorization and are **fully configurable per hospital**.
- **Least-privilege navigation.** The interface hides everything a user has no permission to use —
  sensitive modules simply do not appear for unauthorized staff.
- **Sensitive-access logging.** Opening a patient chart is itself recorded, so it is always clear
  **who viewed which patient, and when.**
- **Complete, tamper-evident audit trail.** Every create, update, and delete is written to an
  **append-only** audit log with the full before/after change, the user, the timestamp, and the
  origin — nothing can be silently altered.
- **Multi-tenant isolation.** In multi-hospital deployments, one hospital can never see or touch
  another hospital's patient data. Isolation is enforced at the data layer, not just the UI.
- **No accidental data loss.** Records are **soft-deleted** (hidden, not destroyed), so
  information can be recovered and its history preserved.
- **Encryption in transit** (TLS everywhere) and secure secret handling, with the option to keep
  **all data physically inside the hospital** (see Deployment).

> **Privacy guarantee:** For every critical change, SHBYS can answer *who, what, where, and when* —
> tied together end-to-end, from the request to the exact row that changed.

### 3.2 Deploy Your Way — Local or Cloud 🏥☁️

**Where your data lives is your decision.** SHBYS is deployment-agnostic by design, so the same
product can run in whichever model fits the hospital's policy, connectivity, and regulations:

| Model | Best for | What it means |
|---|---|---|
| **On-Premise (Local)** | Hospitals that must keep all patient data physically in-house, or that have unreliable internet | The full system — application and database — runs on the hospital's own servers. **No patient data ever leaves the building.** Works fully offline on the local network. |
| **Private / Public Cloud** | Networks that want central management, automatic backups, and elastic scale | Hosted in a managed cloud with high availability, automated backups, and remote administration — accessible securely from any authorized site. |
| **Hybrid** | Multi-site networks | Central cloud coordination with local resilience — sites keep working even if the wider network is down. |

**This is a configuration choice, not a different product.** Moving from local to cloud (or back)
does not require re-buying, re-training, or rewriting. The architecture is **stateless and
horizontally scalable**, so it grows from a single clinic to a national network without redesign,
and supports **high-availability** database replication for zero-downtime operation.

### 3.3 Optional Secure Push Sign-In for Doctors 👨‍⚕️📲

Clinical accounts are the most sensitive in the hospital. SHBYS offers an **optional, opt-in
push-based sign-in confirmation** specifically for doctor (and other privileged) logins:

- When enabled, a doctor signing in receives a **push notification** on their registered device
  and must **approve the login** before access is granted — a strong second factor that stops
  stolen passwords from being enough.
- **Configurable per hospital and per role** — enable it only for doctors, for all clinicians, or
  turn it off entirely, according to your security policy.
- Push can also deliver **real-time alerts** to clinicians (e.g. a critical lab result to approve,
  or a new assignment) — keeping doctors informed without watching a screen.
- Every login attempt — successful or failed, with the reason — is recorded in the login history.

### 3.4 Truly Multilingual, Right-to-Left Native 🌍

- **Dari, Pashto, and English**, with Dari as the default.
- **Instant language switching** on every page — including the login screen — with **no reload
  and no re-login.** The entire layout mirrors for RTL: sidebar, menus, tables, forms, and icons
  all flip correctly, so the app feels *originally built* in the user's language.
- **Local calendar and numerals.** Dates can be shown in the **Hijri Shamsi (Jalali)** calendar
  for Dari/Pashto and Gregorian for English; hospitals can choose Western (0–9) or
  Eastern-Arabic (۰–۹) digits. Identifiers like MRNs always stay unambiguous.
- **Nothing is hardcoded** — every label, message, and report heading is translatable, and all
  three languages stay in lock-step.

### 3.5 Built for Non-Technical Users

- **Minimal-click workflows** — the system does the heavy lifting; forms are short and forgiving.
- **One clear primary action per screen** — no guessing what to do next.
- **Large touch targets**, a calm clinical color palette, and status shown with **icon + text**
  (never color alone) for accessibility.
- **Never stranded** — every screen has friendly empty states, clear errors with retry, and
  helpful loading indicators.
- **Works on any device** — desktop, tablet, or mobile web browser, with layouts that adapt
  automatically.

---

## 4. Core Modules

SHBYS covers the entire hospital operation in one integrated platform:

| Module | What it does |
|---|---|
| **Dashboard** | Real-time KPIs, alerts, and "today at a glance" for each role. |
| **Patient Management** | Registration (national ID optional), search, and a complete profile: history, allergies, diagnoses, attachments, and visits. |
| **Appointments** | Calendar, booking, live queue, and status board. |
| **Clinical** | Doctor's encounter workspace: vitals, diagnosis (ICD-10), prescriptions, orders, notes, and follow-up. |
| **Laboratory** | Worklist, sample tracking, result entry, and result approval — abnormal values flagged. |
| **Radiology** | Worklist, imaging, structured reporting, and image storage. |
| **Pharmacy** | Dispensing, inventory, expiry-aware stock (first-expiry-first-out), and low-stock alerts. |
| **Admissions (IPD)** | Admit, live bed/ward board, transfer, and discharge. |
| **Billing** | Invoices, payments (cash/card/mobile), receipts, and daily cash reconciliation. |
| **Reports** | Operational, clinical, and financial reports — exportable to PDF and Excel. |
| **Administration** | Users, roles & permissions, audit trail, active sessions, and hospital setup. |

---

## 5. The Screens

### 5.1 Login
A clean, focused sign-in with hospital selection and a language switcher available even before
logging in — so users start in their own language. Optional push sign-in confirmation can be
enabled for clinical accounts.

### 5.2 Dashboard
Large, glanceable KPI cards (patients, admissions, appointments, bed occupancy, pending labs),
a live patient-flow chart, pharmacy alerts, and bed occupancy by ward — each card links straight
to its module. Everything is color-coded with clear semantics (green = normal, amber = warning,
red = critical).

### 5.3 Patient List (search-first)
A single search box finds any patient by MRN, national ID, passport, phone, or name, with the
most relevant match first. Identifiers always render clearly, even in right-to-left layouts.

### 5.4 Register Patient (ID optional)
A short, forgiving form — name, gender, age or date of birth, phone — where **identity documents
are optional**, reflecting real-world conditions. A duplicate guard suggests possible existing
patients before saving, and a unique medical record number (MRN) is generated automatically.

### 5.5 Encounter Workspace (Doctor)
A focused clinical cockpit with tabs for vitals, diagnosis (ICD-10 search), prescriptions,
lab/radiology orders, notes, and follow-up. A **red allergy banner stays visible** throughout the
encounter. Completing the visit automatically dispatches orders to the lab, radiology, and
pharmacy worklists.

### 5.6 Laboratory Worklist & Approval
A clear queue by status (requested, collected, resulted, to approve). Technicians enter results;
a doctor or senior reviewer approves them, and the approved result appears on the patient's chart —
abnormal values highlighted.

### 5.7 Mobile & Tablet
The same system, re-flowed for smaller screens: stacked cards, bottom navigation, large touch
targets, and a sticky primary action — with identical language and privacy behavior.

---

## 6. Security & Trust — At a Glance

| Area | What SHBYS provides |
|---|---|
| **Authentication** | Short-lived sessions, secure token handling, and **optional push-based sign-in** for privileged users. |
| **Authorization** | Fine-grained, permission-based access control; roles are configurable bundles of permissions, per hospital. |
| **Audit trail** | Append-only log of every change (who / what / where / when), including sensitive-record access. |
| **Session control** | Admins can view and revoke active sessions; idle and absolute timeouts; configurable concurrent-session limits. |
| **Password policy** | Configurable strength and expiry, strong hashing, reuse prevention, and lockout after failed attempts. |
| **Data isolation** | Strict per-hospital separation in multi-tenant deployments, enforced at the data layer. |
| **Data protection** | Encryption in transit, secure secret storage, soft-delete recovery, and the option to keep all data on-premise. |
| **Hardening** | Injection-safe data access, strict input validation, rate-limited sign-in, and modern security headers. |

---

## 7. Why It Scales

- **Stateless application tier** — add capacity simply by adding servers.
- **High-availability database** — primary plus read replicas for resilience and fast reporting,
  ready for zero-downtime failover.
- **Multi-hospital from day one** — one platform serves a single clinic or an entire national
  network, with clean data isolation between sites.
- **Separation of concerns** — a clean, modular architecture keeps the system maintainable and
  future-proof as new modules are added.

---

## 8. What You Get

- A **single, unified platform** across every hospital department — no silos, no double entry.
- A **native-language experience** in Dari, Pashto, and English.
- **Uncompromising patient privacy** with a complete, tamper-evident audit trail.
- **Freedom to choose** where your data lives — local, cloud, or hybrid — without changing product.
- **Optional enhanced security** for clinical accounts via push sign-in.
- Software that **non-technical staff can actually use**, confidently, from day one.

---

> **SHBYS** — modern hospital software that respects your patients, your staff, and your data.
>
> *Local or cloud. Your language. Your rules.*
