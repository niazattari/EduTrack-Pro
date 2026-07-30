/**
 * Core domain types for EduTrack Pro.
 */

export type Gender = "Male" | "Female" | "Other";

export type Grade = "A+" | "A" | "B" | "C" | "D" | "F";

export type Status = "PASS" | "FAIL";

/** Raw, editable fields a teacher enters for a student. */
export interface StudentInput {
  name: string;
  gender: Gender;
  className: string;
  math: number;
  science: number;
  english: number;
  computer: number;
}

/** Full student record, including server-computed fields. Mirrors one row of the "Students" sheet. */
export interface Student extends StudentInput {
  id: string;
  total: number;
  average: number;
  percentage: number;
  grade: Grade;
  status: Status;
  lastUpdated: string; // ISO date string
}

/** Column order used when reading/writing the Google Sheet. Keep in sync with the "Students" tab. */
export const SHEET_COLUMNS = [
  "id", // A
  "name", // B
  "gender", // C
  "className", // D
  "math", // E
  "science", // F
  "english", // G
  "computer", // H
  "total", // I
  "average", // J
  "percentage", // K
  "grade", // L
  "status", // M
  "lastUpdated", // N
] as const;

export const SUBJECTS = ["math", "science", "english", "computer"] as const;
export type Subject = (typeof SUBJECTS)[number];

export interface DashboardStats {
  totalStudents: number;
  averagePerformance: number;
  topPerformer: Student | null;
  passRate: number;
  failRate: number;
  highestMarks: number;
}

export interface SubjectAverage {
  subject: Subject;
  label: string;
  average: number;
}

export interface ApiResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}
