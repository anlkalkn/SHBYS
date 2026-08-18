# 08 — UI/UX Wireframe Concepts

ASCII wireframes show **LTR (en-US)**. In RTL (Dari/Pashto) the entire layout mirrors: sidebar on
the right, primary actions on the left, text right-aligned, chevrons flipped. Numbers, MRNs, and
phone numbers stay LTR inside RTL text.

## 1. Design language

- **Calm, clinical palette:** teal/blue primary, white surfaces, generous whitespace.
- **Status semantics:** green = normal/available, amber = warning/low, red = critical/abnormal.
  Always paired with an icon + text (never color alone).
- **Cards** for grouping; **large buttons** (≥44px); clear typographic hierarchy; minimal chrome.
- One **primary action** per screen. Dense data lives in tables with sticky headers + filters.

## 2. Login

```
┌──────────────────────────────────────────────┐
│                  [ SHBYS logo ]               │
│        Afghan Hospital Information System      │
│                                                │
│   Username  [______________________]           │
│   Password  [______________________] 👁         │
│   Hospital  [ Kabul Central ▾ ]                │
│                                                │
│            [   Sign in   ]                      │
│                                  [ fa ▾ ] 🌐    │  ← language switch even on login
└──────────────────────────────────────────────┘
```

## 3. App shell

```
┌──────────────────────────────────────────────────────────────────────┐
│ ☰  SHBYS   [ 🔍 Search MRN / Tazkira / phone / name ........ ]  fa▾ 🔔 ⚕Dr.A│
├───────────┬──────────────────────────────────────────────────────────┤
│ ▣ Dashboard│  Page header ........................  [ + Primary action ]│
│ 👤 Patients│  ┌───────────────────────────────────────────────────────┐│
│ 📅 Appoint.│  │                                                       ││
│ 🩺 Clinical│  │                  page content                         ││
│ 🧪 Lab     │  │                                                       ││
│ 🩻 Radiology│ └───────────────────────────────────────────────────────┘│
│ 💊 Pharmacy│                                                            │
│ 🛏 Admission│                                                           │
│ 🧾 Billing  │                                                           │
│ 📊 Reports  │                                                           │
│ ⚙ Admin    │                                                           │
└───────────┴──────────────────────────────────────────────────────────┘
   (RTL: this whole sidebar moves to the right edge)
```

## 4. Dashboard

```
┌ Dashboard ─ Today, 22 Jun 2026 ─────────────────────────  [ Print ] ──┐
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐      │
│ │Patients  │ │Admissions│ │Appoint.  │ │Occupancy │ │Lab pend. │      │
│ │  248  ▲  │ │   31     │ │  86/104  │ │  78% 🟧  │ │   12 🟥  │      │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘      │
│ ┌─ Patient flow (today) ─────────────┐ ┌─ Pharmacy alerts ──────────┐ │
│ │  ▁▃▅▇▆▄▂  hourly bar chart         │ │ • Amoxicillin  low (8) 🟧  │ │
│ │                                    │ │ • Insulin     critical 🟥  │ │
│ └────────────────────────────────────┘ └────────────────────────────┘ │
│ ┌─ Lab status ───────────┐ ┌─ Bed occupancy by ward ────────────────┐ │
│ │ Requested  9           │ │ Surgery   ███████░░ 70%                 │ │
│ │ In progress 3          │ │ Pediatric █████████ 92% 🟥             │ │
│ │ To approve 12 🟥       │ │ Maternity █████░░░░ 55%                 │ │
│ └────────────────────────┘ └────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────┘
```
KPI cards are large, glanceable, color-coded; each links to its module.

## 5. Patient list (search-first)

```
┌ Patients ──────────────────────────────  [ + Register new patient ] ──┐
│ [ 🔍 MRN / Tazkira / Passport / phone / name ........... ]  [Filters ▾]│
│ ┌────────────┬──────────────┬───────┬──────┬───────────┬────────────┐ │
│ │ MRN        │ Name         │ Gender│ Age  │ Phone     │ Last visit │ │
│ ├────────────┼──────────────┼───────┼──────┼───────────┼────────────┤ │
│ │ KBL-2606-…7│ Ahmad Zahir  │ M     │ 34   │ 0700-123… │ 18 Jun     │ │
│ │ KBL-2606-…3│ Fatima Noor  │ F     │ 27   │ 0744-555… │ 21 Jun     │ │
│ └────────────┴──────────────┴───────┴──────┴───────────┴────────────┘ │
│                                              ◀  1 2 3 … 12  ▶          │
└──────────────────────────────────────────────────────────────────────┘
   MRN column renders LTR even in RTL layout (via <bdi>).
```

## 6. Register patient (ID optional)

```
┌ Register new patient ─────────────────────────────────────────────────┐
│ Personal                                                              │
│  First name* [__________]  Last name [__________]                     │
│  Father name [__________]  Grandfather [__________]                   │
│  Gender* ( ◉ Male  ○ Female )   Date of birth [__/__/____]            │
│                                  └ or Estimated age [___] years        │
│  Phone [_____________]  Province [ Kabul ▾ ]  District [ … ▾ ]         │
│                                                                       │
│ Identity (optional — patient may have none)                          │
│  Type ( ○ Tazkira  ○ Passport  ○ Other  ◉ None )                      │
│  Number [____________________]   (hidden when "None")                 │
│                                                                       │
│ 🟦 An MRN will be generated automatically on save.                    │
│                                   [ Cancel ]      [ Save patient ]    │
└──────────────────────────────────────────────────────────────────────┘
```

## 7. Encounter workspace (Doctor)

```
┌ Ahmad Zahir · KBL-2606-000147 · M/34 · 🩸 O+  ⚠ Penicillin allergy ───┐
│ [Vitals] [Diagnosis] [Prescription] [Lab/Rad] [Notes] [Follow-up]     │
│ ─ Vitals ───────────────────────────────────────────────────────────  │
│  Temp [37.2]°C  Pulse [82]  BP [120/80]  SpO₂ [98]%  Wt [70]kg        │
│ ─ Diagnosis ────────────────────────────────────────────────────────  │
│  [ 🔍 ICD-10 search… ]  + Add        • J06.9 Acute URTI (provisional) │
│ ─ Prescription ─────────────────────────────────────────────────────  │
│  Drug [Amoxicillin 500mg] Dose [1] Freq [TID] Days [7]  + Add line     │
│                                          [ Save draft ] [ Complete visit ]│
└──────────────────────────────────────────────────────────────────────┘
   Allergy banner is red + icon, always visible during the encounter.
```

## 8. Lab worklist & result approval

```
┌ Laboratory ─ Worklist ───────────────  [All][Requested][To approve 🟥]┐
│ ┌─────────┬─────────────┬──────────────┬──────────┬─────────────────┐ │
│ │ Order   │ Patient/MRN │ Tests        │ Status   │ Action          │ │
│ ├─────────┼─────────────┼──────────────┼──────────┼─────────────────┤ │
│ │ L-10231 │ KBL-…147    │ CBC, BUN     │ Collected│ [ Enter result ]│ │
│ │ L-10228 │ KBL-…093    │ FBS          │ Resulted │ [ Approve ]     │ │
│ └─────────┴─────────────┴──────────────┴──────────┴─────────────────┘ │
└──────────────────────────────────────────────────────────────────────┘
```

## 9. Mobile / tablet

```
┌───────────────┐   • Sidebar → bottom nav or hamburger drawer
│ ☰ SHBYS  🔍 fa▾│   • KPI cards stack 1–2 per row
│───────────────│   • Tables → stacked cards on narrow screens
│ ┌───────────┐ │   • Large touch targets, sticky primary action
│ │ Patients  │ │   • Same RTL/LTR rules apply
│ │   248 ▲   │ │
│ └───────────┘ │
│ ┌───────────┐ │
│ │ Lab pend. │ │
│ │   12 🟥   │ │
│ └───────────┘ │
│ [▣][👤][🩺][💊]│  ← bottom nav (mirrors in RTL)
└───────────────┘
```

## 10. Reusable components

`StatCard` · `PageHeader` (title + 1 CTA) · `DataTable` (sortable, filterable, RTL-aware) ·
`StatusChip` (icon+color+label) · `ConfirmDialog` · `EmptyState` · `AllergyBanner` ·
`LanguageSwitcher` · `Can` (permission gate) · `LtrText`/`<bdi>` wrapper for IDs & numbers.
