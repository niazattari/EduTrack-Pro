import type { Grade, Status, StudentInput, Subject } from "../types/student.js";
import { SUBJECTS } from "../types/student.js";

export const MAX_MARKS_PER_SUBJECT = 100;
export const MAX_TOTAL_MARKS = MAX_MARKS_PER_SUBJECT * SUBJECTS.length;

/** Sum of all subject marks. */
export function calculateTotal(input: Pick<StudentInput, Subject>): number {
  return SUBJECTS.reduce((sum, subject) => sum + Number(input[subject] ?? 0), 0);
}

/** Mean mark across subjects. */
export function calculateAverage(total: number): number {
  return round(total / SUBJECTS.length);
}

/** Percentage of the maximum achievable marks. */
export function calculatePercentage(total: number): number {
  return round((total / MAX_TOTAL_MARKS) * 100);
}

/** Letter grade from a percentage, following the school's standard grading scale. */
export function calculateGrade(percentage: number): Grade {
  if (percentage >= 90) return "A+";
  if (percentage >= 80) return "A";
  if (percentage >= 70) return "B";
  if (percentage >= 60) return "C";
  if (percentage >= 50) return "D";
  return "F";
}

/** PASS/FAIL threshold: 50% or above passes. */
export function calculateStatus(percentage: number): Status {
  return percentage >= 50 ? "PASS" : "FAIL";
}

/** Runs the full derivation pipeline (total -> average -> percentage -> grade -> status). */
export function deriveComputedFields(input: Pick<StudentInput, Subject>) {
  const total = calculateTotal(input);
  const average = calculateAverage(total);
  const percentage = calculatePercentage(total);
  const grade = calculateGrade(percentage);
  const status = calculateStatus(percentage);
  return { total, average, percentage, grade, status };
}

export function round(value: number, decimals = 1): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function isTopPerformer(percentage: number): boolean {
  return percentage >= 90;
}
