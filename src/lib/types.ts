export type RecordCategory =
  | "blood"
  | "prescription"
  | "imaging"
  | "vaccination"
  | "consultation"
  | "other";

export interface TestHighlight {
  id: string;
  name: string;
  value: string;
  unit: string;
  range: string;
  statusText: string;
  pct: number;
  ok: boolean;
  needsReview?: boolean;
}

export interface MedicalRecord {
  id: string;
  dateLabel: string;
  isoDate: string;
  year: string;
  type: RecordCategory;
  typeLabel: string;
  title: string;
  summary: string;
  facility: string;
  doctor: string;
  patientName: string;
  fileName: string;
  fileType: "PDF" | "JPG" | "PNG";
  needsCheck: boolean;
  highlights: TestHighlight[];
  medicines?: string[];
  notes?: string;
}

export interface BiomarkerPoint {
  date: string;
  value: number;
  lab: string;
  note: string;
}

export interface BiomarkerSeries {
  id: "hb" | "vitd" | "hba1c";
  label: string;
  unit: string;
  refLow: number;
  refHigh: number;
  headline: string;
  subline: string;
  guardNote: string;
  points: BiomarkerPoint[];
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  action: string;
  detail: string;
}

export interface UserSession {
  id?: string;
  name: string;
  email: string;
  ageLabel: string;
  aiConsentGranted: boolean;
  aiConsentDate: string;
}
