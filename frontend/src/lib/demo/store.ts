// Demo data layer for the presentation build.
// Everything lives in localStorage so changes (e.g. a doctor writing a prescription)
// survive reloads and are visible from the patient portal — no backend required.
// In production this module is replaced by the ASP.NET Core API (see lib/api/client.ts).

export interface DemoDoctor {
  id: string;
  name: string;
  specialty: string;
  room: string;
  /** Presence right now — drives the front-desk availability board. */
  nowStatus: 'free' | 'busy' | 'off';
  /** Only doctors with credentials can sign in (demo: just the first one). */
  username?: string;
  password?: string;
}

export interface DemoReceptionist {
  id: string;
  name: string;
  username: string;
  password: string;
}

export interface Appointment {
  id: string;
  apptNo: string;
  /** null → walk-in / externally registered patient (name only). */
  patientId: string | null;
  patientName: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  date: string; // ISO yyyy-mm-dd
  time: string; // HH:mm
  reason?: string;
  status: 'booked' | 'checkedIn' | 'inProgress' | 'completed' | 'cancelled';
  bookedBy: 'patient' | 'reception';
}

export interface DemoPatient {
  id: string;
  mrn: string;
  name: string;
  gender: 'male' | 'female';
  age: number;
  phone: string;
  bloodType: string;
  allergies: string[];
  lastVisit: string;
  username: string;
  password: string;
}

export interface PrescriptionItem {
  drug: string;
  dose: string;
  frequency: string;
  duration: string;
}

export interface Prescription {
  id: string;
  rxNo: string;
  patientId: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  date: string; // ISO yyyy-mm-dd
  diagnosis: string;
  notes?: string;
  items: PrescriptionItem[];
  status: 'active' | 'dispensed';
}

export interface LabRow {
  test: string;
  result: string;
  unit: string;
  ref: string;
  flag: 'normal' | 'high' | 'low' | 'critical';
}

export interface LabReport {
  id: string;
  orderNo: string;
  patientId: string;
  date: string;
  panel: string;
  status: 'approved' | 'pending';
  rows: LabRow[];
}

export interface DemoDb {
  doctors: DemoDoctor[];
  receptionists: DemoReceptionist[];
  patients: DemoPatient[];
  prescriptions: Prescription[];
  labReports: LabReport[];
  appointments: Appointment[];
}

const KEY = 'shbys-demo-db-v2';

/** 30-minute outpatient slots (12:00–13:00 is the lunch break). */
export const WORK_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
] as const;

const TODAY = new Date().toISOString().slice(0, 10);

const SEED: DemoDb = {
  doctors: [
    { id: 'd1', name: 'Dr. Naseer Ahmadi', specialty: 'Internal Medicine', room: '104', nowStatus: 'free', username: 'doctor', password: '1234' },
    { id: 'd2', name: 'Dr. Laila Rahmani', specialty: 'Cardiology', room: '108', nowStatus: 'free' },
    { id: 'd3', name: 'Dr. Sardar Wali', specialty: 'Pediatrics', room: '112', nowStatus: 'busy' },
    { id: 'd4', name: 'Dr. Maryam Hotak', specialty: 'Gynecology', room: '204', nowStatus: 'off' },
    { id: 'd5', name: 'Dr. Habib Sultani', specialty: 'Orthopedics', room: '210', nowStatus: 'free' },
  ],
  receptionists: [
    { id: 'r1', name: 'Parwin Sahar', username: 'reception', password: '1234' },
  ],
  patients: [
    {
      id: 'p1', mrn: 'KBL-2606-000147', name: 'Ahmad Zahir', gender: 'male', age: 34,
      phone: '0700123456', bloodType: 'A+', allergies: ['Penicillin'], lastVisit: '2026-07-06',
      username: 'ahmad', password: '1234',
    },
    {
      id: 'p2', mrn: 'KBL-2606-000153', name: 'Fatima Noor', gender: 'female', age: 27,
      phone: '0744555121', bloodType: 'O+', allergies: [], lastVisit: '2026-07-08',
      username: 'fatima', password: '1234',
    },
    {
      id: 'p3', mrn: 'KBL-2606-000159', name: 'Bilal Karimi', gender: 'male', age: 9,
      phone: '0788909090', bloodType: 'B+', allergies: ['Sulfa drugs'], lastVisit: '2026-07-01',
      username: 'bilal', password: '1234',
    },
  ],
  prescriptions: [
    {
      id: 'rx1', rxNo: 'RX-26-00412', patientId: 'p1', doctorId: 'd1',
      doctorName: 'Dr. Naseer Ahmadi', specialty: 'Internal Medicine',
      date: '2026-06-18', diagnosis: 'Hypertension (essential)', status: 'dispensed',
      items: [
        { drug: 'Amlodipine 5 mg', dose: '1 tablet', frequency: '1× daily', duration: '30 days' },
        { drug: 'Aspirin 81 mg', dose: '1 tablet', frequency: '1× daily', duration: '30 days' },
      ],
      notes: 'Monitor blood pressure at home; follow-up in 4 weeks.',
    },
    {
      id: 'rx2', rxNo: 'RX-26-00468', patientId: 'p1', doctorId: 'd1',
      doctorName: 'Dr. Naseer Ahmadi', specialty: 'Internal Medicine',
      date: '2026-07-06', diagnosis: 'Acute bronchitis', status: 'active',
      items: [
        { drug: 'Azithromycin 500 mg', dose: '1 tablet', frequency: '1× daily', duration: '3 days' },
        { drug: 'Salbutamol inhaler', dose: '2 puffs', frequency: 'When needed', duration: '14 days' },
        { drug: 'Paracetamol 500 mg', dose: '1 tablet', frequency: '3× daily', duration: '5 days' },
      ],
    },
    {
      id: 'rx3', rxNo: 'RX-26-00455', patientId: 'p2', doctorId: 'd1',
      doctorName: 'Dr. Naseer Ahmadi', specialty: 'Internal Medicine',
      date: '2026-07-02', diagnosis: 'Iron-deficiency anemia', status: 'dispensed',
      items: [
        { drug: 'Ferrous sulfate 325 mg', dose: '1 tablet', frequency: '2× daily', duration: '60 days' },
        { drug: 'Vitamin C 500 mg', dose: '1 tablet', frequency: '1× daily', duration: '60 days' },
      ],
      notes: 'Take iron with vitamin C; avoid tea for 1 hour after the dose.',
    },
    {
      id: 'rx4', rxNo: 'RX-26-00473', patientId: 'p3', doctorId: 'd1',
      doctorName: 'Dr. Naseer Ahmadi', specialty: 'Internal Medicine',
      date: '2026-07-01', diagnosis: 'Acute otitis media', status: 'dispensed',
      items: [
        { drug: 'Amoxicillin 250 mg/5 ml syrup', dose: '5 ml', frequency: '3× daily', duration: '7 days' },
        { drug: 'Ibuprofen 100 mg/5 ml syrup', dose: '5 ml', frequency: '3× daily', duration: '3 days' },
      ],
    },
  ],
  labReports: [
    {
      id: 'lab1', orderNo: 'L-10231', patientId: 'p1', date: '2026-07-06',
      panel: 'CBC + Renal function', status: 'approved',
      rows: [
        { test: 'Hemoglobin', result: '14.2', unit: 'g/dL', ref: '13.5 – 17.5', flag: 'normal' },
        { test: 'WBC', result: '11.8', unit: '×10³/µL', ref: '4.0 – 11.0', flag: 'high' },
        { test: 'Platelets', result: '265', unit: '×10³/µL', ref: '150 – 450', flag: 'normal' },
        { test: 'BUN', result: '16', unit: 'mg/dL', ref: '7 – 20', flag: 'normal' },
        { test: 'Creatinine', result: '1.0', unit: 'mg/dL', ref: '0.7 – 1.3', flag: 'normal' },
      ],
    },
    {
      id: 'lab2', orderNo: 'L-10188', patientId: 'p1', date: '2026-06-18',
      panel: 'Lipid profile', status: 'approved',
      rows: [
        { test: 'Total cholesterol', result: '212', unit: 'mg/dL', ref: '< 200', flag: 'high' },
        { test: 'LDL', result: '138', unit: 'mg/dL', ref: '< 130', flag: 'high' },
        { test: 'HDL', result: '44', unit: 'mg/dL', ref: '> 40', flag: 'normal' },
        { test: 'Triglycerides', result: '150', unit: 'mg/dL', ref: '< 150', flag: 'normal' },
      ],
    },
    {
      id: 'lab3', orderNo: 'L-10228', patientId: 'p2', date: '2026-07-02',
      panel: 'CBC + Iron studies', status: 'approved',
      rows: [
        { test: 'Hemoglobin', result: '9.8', unit: 'g/dL', ref: '12.0 – 15.5', flag: 'low' },
        { test: 'Ferritin', result: '8', unit: 'ng/mL', ref: '12 – 150', flag: 'low' },
        { test: 'MCV', result: '72', unit: 'fL', ref: '80 – 100', flag: 'low' },
        { test: 'Serum iron', result: '30', unit: 'µg/dL', ref: '60 – 170', flag: 'low' },
      ],
    },
    {
      id: 'lab4', orderNo: 'L-10233', patientId: 'p3', date: '2026-07-01',
      panel: 'CBC', status: 'approved',
      rows: [
        { test: 'Hemoglobin', result: '12.9', unit: 'g/dL', ref: '11.5 – 14.5', flag: 'normal' },
        { test: 'WBC', result: '13.4', unit: '×10³/µL', ref: '5.0 – 13.0', flag: 'high' },
        { test: 'Platelets', result: '310', unit: '×10³/µL', ref: '150 – 450', flag: 'normal' },
      ],
    },
  ],
  appointments: [
    // Dr. Ahmadi's morning is mostly done (matches the dashboard demo numbers).
    { id: 'a1', apptNo: 'A-26-0901', patientId: 'p1', patientName: 'Ahmad Zahir', doctorId: 'd1', doctorName: 'Dr. Naseer Ahmadi', specialty: 'Internal Medicine', date: TODAY, time: '09:00', reason: 'Follow-up — hypertension', status: 'completed', bookedBy: 'reception' },
    { id: 'a2', apptNo: 'A-26-0902', patientId: 'p2', patientName: 'Fatima Noor', doctorId: 'd1', doctorName: 'Dr. Naseer Ahmadi', specialty: 'Internal Medicine', date: TODAY, time: '09:30', reason: 'Anemia review', status: 'completed', bookedBy: 'patient' },
    { id: 'a3', apptNo: 'A-26-0903', patientId: 'p3', patientName: 'Bilal Karimi', doctorId: 'd1', doctorName: 'Dr. Naseer Ahmadi', specialty: 'Internal Medicine', date: TODAY, time: '10:00', reason: 'Ear pain follow-up', status: 'completed', bookedBy: 'reception' },
    { id: 'a4', apptNo: 'A-26-0904', patientId: null, patientName: 'Omar Stanikzai', doctorId: 'd1', doctorName: 'Dr. Naseer Ahmadi', specialty: 'Internal Medicine', date: TODAY, time: '11:00', reason: 'Chest pain assessment', status: 'inProgress', bookedBy: 'reception' },
    // Cardiology has a light day; Pediatrics is busier.
    { id: 'a5', apptNo: 'A-26-0905', patientId: null, patientName: 'Zahra Hosseini', doctorId: 'd2', doctorName: 'Dr. Laila Rahmani', specialty: 'Cardiology', date: TODAY, time: '10:00', reason: 'Palpitations', status: 'completed', bookedBy: 'reception' },
    { id: 'a6', apptNo: 'A-26-0906', patientId: null, patientName: 'Karim Rahimi', doctorId: 'd3', doctorName: 'Dr. Sardar Wali', specialty: 'Pediatrics', date: TODAY, time: '09:00', reason: 'Fever', status: 'completed', bookedBy: 'reception' },
    { id: 'a7', apptNo: 'A-26-0907', patientId: null, patientName: 'Nadia Osmani', doctorId: 'd3', doctorName: 'Dr. Sardar Wali', specialty: 'Pediatrics', date: TODAY, time: '09:30', reason: 'Vaccination', status: 'completed', bookedBy: 'patient' },
    { id: 'a8', apptNo: 'A-26-0908', patientId: null, patientName: 'Yusuf Barakzai', doctorId: 'd3', doctorName: 'Dr. Sardar Wali', specialty: 'Pediatrics', date: TODAY, time: '11:00', reason: 'Cough', status: 'inProgress', bookedBy: 'reception' },
    { id: 'a9', apptNo: 'A-26-0909', patientId: null, patientName: 'Sohrab Nazari', doctorId: 'd5', doctorName: 'Dr. Habib Sultani', specialty: 'Orthopedics', date: TODAY, time: '13:00', reason: 'Knee pain', status: 'booked', bookedBy: 'reception' },
  ],
};

function isBrowser() {
  return typeof window !== 'undefined';
}

/** Loads the demo DB, seeding localStorage on first use. */
export function getDb(): DemoDb {
  if (!isBrowser()) return SEED;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DemoDb>;
      // Older snapshots may predate newly added collections — backfill them from
      // the seed instead of crashing, and persist the healed shape.
      const healed: DemoDb = {
        doctors: parsed.doctors ?? SEED.doctors,
        receptionists: parsed.receptionists ?? SEED.receptionists,
        patients: parsed.patients ?? SEED.patients,
        prescriptions: parsed.prescriptions ?? SEED.prescriptions,
        labReports: parsed.labReports ?? SEED.labReports,
        appointments: parsed.appointments ?? SEED.appointments,
      };
      if (Object.keys(healed).some((k) => !(k in parsed))) {
        window.localStorage.setItem(KEY, JSON.stringify(healed));
      }
      return healed;
    }
  } catch {
    /* corrupted storage → reseed */
  }
  window.localStorage.setItem(KEY, JSON.stringify(SEED));
  return SEED;
}

function saveDb(db: DemoDb) {
  if (isBrowser()) window.localStorage.setItem(KEY, JSON.stringify(db));
}

export function getPatient(id: string): DemoPatient | undefined {
  return getDb().patients.find((p) => p.id === id);
}

export function getPrescriptions(patientId: string): Prescription[] {
  return getDb()
    .prescriptions.filter((r) => r.patientId === patientId)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getLabReports(patientId: string): LabReport[] {
  return getDb()
    .labReports.filter((r) => r.patientId === patientId)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getDoctors(): DemoDoctor[] {
  return getDb().doctors;
}

/** Appointments for a given day (default: today), sorted by time. */
export function getAppointmentsForDate(date = TODAY): Appointment[] {
  return getDb()
    .appointments.filter((a) => a.date === date)
    .sort((a, b) => a.time.localeCompare(b.time));
}

/** A patient's own appointments, upcoming first. */
export function getPatientAppointments(patientId: string): Appointment[] {
  return getDb()
    .appointments.filter((a) => a.patientId === patientId)
    .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
}

/** Free 30-minute slots for a doctor today (cancelled slots become free again). */
export function getFreeSlots(doctorId: string, date = TODAY): string[] {
  const taken = new Set(
    getDb()
      .appointments.filter((a) => a.doctorId === doctorId && a.date === date && a.status !== 'cancelled')
      .map((a) => a.time)
  );
  return WORK_SLOTS.filter((s) => !taken.has(s));
}

/** Registers a new patient with a generated MRN and portal credentials. */
export function addPatient(input: {
  name: string;
  gender: 'male' | 'female';
  age: number;
  phone: string;
  bloodType: string;
  allergies: string[];
}): DemoPatient {
  const db = getDb();
  const ym = TODAY.slice(2, 7).replace('-', ''); // '2607' — matches the seeded MRN style
  const seq = 180 + db.patients.length;

  // Portal username from the (latin) first name; suffixed when already taken.
  const base =
    input.name.trim().split(/\s+/)[0].toLowerCase().replace(/[^a-z0-9]/g, '') || 'patient';
  let username = base;
  let n = 1;
  while (db.patients.some((p) => p.username === username)) username = `${base}${++n}`;

  const patient: DemoPatient = {
    id: `p-${Date.now()}`,
    mrn: `KBL-${ym}-${String(seq).padStart(6, '0')}`,
    name: input.name.trim(),
    gender: input.gender,
    age: input.age,
    phone: input.phone.trim(),
    bloodType: input.bloodType,
    allergies: input.allergies,
    lastVisit: TODAY,
    username,
    password: '1234',
  };
  db.patients.push(patient);
  saveDb(db);
  return patient;
}

/** Books an appointment and returns it (with generated id / number). */
export function addAppointment(input: {
  patientId: string | null;
  patientName: string;
  doctorId: string;
  time: string;
  reason?: string;
  bookedBy: Appointment['bookedBy'];
}): Appointment {
  const db = getDb();
  const doctor = db.doctors.find((d) => d.id === input.doctorId);
  if (!doctor) throw new Error(`Unknown doctor: ${input.doctorId}`);
  const appt: Appointment = {
    id: `a-${Date.now()}`,
    apptNo: `A-26-${String(910 + db.appointments.length).padStart(4, '0')}`,
    patientId: input.patientId,
    patientName: input.patientName,
    doctorId: doctor.id,
    doctorName: doctor.name,
    specialty: doctor.specialty,
    date: TODAY,
    time: input.time,
    reason: input.reason,
    status: 'booked',
    bookedBy: input.bookedBy,
  };
  db.appointments.push(appt);
  saveDb(db);
  return appt;
}

/** Persists a new prescription and returns it (with generated id / Rx number). */
export function addPrescription(
  input: Omit<Prescription, 'id' | 'rxNo' | 'status' | 'date'>
): Prescription {
  const db = getDb();
  const seq = 480 + db.prescriptions.length; // continues after the seeded numbers
  const rx: Prescription = {
    ...input,
    id: `rx-${Date.now()}`,
    rxNo: `RX-26-${String(seq).padStart(5, '0')}`,
    date: new Date().toISOString().slice(0, 10),
    status: 'active',
  };
  db.prescriptions.push(rx);
  saveDb(db);
  return rx;
}
