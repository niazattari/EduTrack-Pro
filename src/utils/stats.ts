import type { DashboardStats, Student, Subject, SubjectAverage } from "../types/student.js";
import { SUBJECTS } from "../types/student.js";
import { round } from "./calculations.js";

const SUBJECT_LABELS: Record<Subject, string> = {
  math: "Math",
  science: "Science",
  english: "English",
  computer: "Computer",
};

export function computeDashboardStats(students: Student[]): DashboardStats {
  if (students.length === 0) {
    return { totalStudents: 0, averagePerformance: 0, topPerformer: null, passRate: 0, failRate: 0, highestMarks: 0 };
  }
  const totalStudents = students.length;
  const averagePerformance = round(students.reduce((sum, s) => sum + s.percentage, 0) / totalStudents);
  const topPerformer = [...students].sort((a, b) => b.percentage - a.percentage)[0];
  const passCount = students.filter((s) => s.status === "PASS").length;
  const passRate = round((passCount / totalStudents) * 100);
  const failRate = round(100 - passRate);
  const highestMarks = Math.max(...students.map((s) => s.total));
  return { totalStudents, averagePerformance, topPerformer, passRate, failRate, highestMarks };
}

export function computeSubjectAverages(students: Student[]): SubjectAverage[] {
  return SUBJECTS.map((subject) => ({
    subject,
    label: SUBJECT_LABELS[subject],
    average: students.length ? round(students.reduce((sum, s) => sum + s[subject], 0) / students.length) : 0,
  }));
}

export function computeGradeDistribution(students: Student[]): Record<string, number> {
  const dist: Record<string, number> = { "A+": 0, A: 0, B: 0, C: 0, D: 0, F: 0 };
  for (const s of students) dist[s.grade] += 1;
  return dist;
}

export function rankStudents(students: Student[]): Student[] {
  return [...students].sort((a, b) => b.percentage - a.percentage || b.total - a.total);
}

export function subjectTopper(students: Student[], subject: Subject): Student | null {
  if (!students.length) return null;
  return [...students].sort((a, b) => b[subject] - a[subject])[0];
}
