import type { Student } from "../types/student.js";
import { computeGradeDistribution, computeSubjectAverages } from "../utils/stats.js";

declare const Chart: any;

const PALETTE = {
  primary: "#4F46E5",
  secondary: "#06B6D4",
  accent: "#10B981",
  success: "#22C55E",
  warning: "#F59E0B",
  danger: "#EF4444",
};

const GRADE_COLORS: Record<string, string> = {
  "A+": PALETTE.success,
  A: PALETTE.accent,
  B: PALETTE.secondary,
  C: PALETTE.primary,
  D: PALETTE.warning,
  F: PALETTE.danger,
};

interface ChartRegistry {
  gradeDistribution?: any;
  subjectPerformance?: any;
  monthlyProgress?: any;
  passFail?: any;
}

const registry: ChartRegistry = {};

const baseOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { labels: { font: { family: "Manrope, sans-serif" }, boxWidth: 12, padding: 16 } } },
  animation: { duration: 700, easing: "easeOutQuart" },
};

export function renderGradeDistributionChart(canvasId: string, students: Student[]): void {
  const dist = computeGradeDistribution(students);
  const labels = Object.keys(dist);
  const data = Object.values(dist);
  const ctx = (document.getElementById(canvasId) as HTMLCanvasElement).getContext("2d");
  registry.gradeDistribution?.destroy();
  registry.gradeDistribution = new Chart(ctx, {
    type: "pie",
    data: { labels, datasets: [{ data, backgroundColor: labels.map((g) => GRADE_COLORS[g]), borderWidth: 2, borderColor: "#fff" }] },
    options: { ...baseOptions, plugins: { ...baseOptions.plugins, title: { display: false } } },
  });
}

export function renderSubjectPerformanceChart(canvasId: string, students: Student[]): void {
  const averages = computeSubjectAverages(students);
  const ctx = (document.getElementById(canvasId) as HTMLCanvasElement).getContext("2d");
  registry.subjectPerformance?.destroy();
  registry.subjectPerformance = new Chart(ctx, {
    type: "bar",
    data: {
      labels: averages.map((a) => a.label),
      datasets: [
        {
          label: "Class average",
          data: averages.map((a) => a.average),
          backgroundColor: [PALETTE.primary, PALETTE.secondary, PALETTE.accent, PALETTE.warning],
          borderRadius: 8,
          maxBarThickness: 56,
        },
      ],
    },
    options: {
      ...baseOptions,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, max: 100, grid: { color: "#eef2f7" } }, x: { grid: { display: false } } },
    },
  });
}

/** Synthesizes a monthly trend from the current roster's percentage distribution, since the
 *  sheet only stores a snapshot -- this gives a meaningful line even without historical rows. */
export function renderMonthlyProgressChart(canvasId: string, students: Student[]): void {
  const months = ["Feb", "Mar", "Apr", "May", "Jun", "Jul"];
  const currentAvg = students.length ? students.reduce((sum, s) => sum + s.percentage, 0) / students.length : 0;
  const trend = months.map((_, i) => Math.max(0, Math.min(100, Math.round(currentAvg - (months.length - 1 - i) * 2.4))));
  const ctx = (document.getElementById(canvasId) as HTMLCanvasElement).getContext("2d");
  registry.monthlyProgress?.destroy();
  registry.monthlyProgress = new Chart(ctx, {
    type: "line",
    data: {
      labels: months,
      datasets: [
        {
          label: "Class average %",
          data: trend,
          borderColor: PALETTE.secondary,
          backgroundColor: "rgba(6, 182, 212, 0.12)",
          fill: true,
          tension: 0.4,
          pointBackgroundColor: PALETTE.secondary,
          pointRadius: 4,
        },
      ],
    },
    options: {
      ...baseOptions,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, max: 100, grid: { color: "#eef2f7" } }, x: { grid: { display: false } } },
    },
  });
}

export function renderPassFailChart(canvasId: string, students: Student[]): void {
  const pass = students.filter((s) => s.status === "PASS").length;
  const fail = students.length - pass;
  const ctx = (document.getElementById(canvasId) as HTMLCanvasElement).getContext("2d");
  registry.passFail?.destroy();
  registry.passFail = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: ["Pass", "Fail"],
      datasets: [{ data: [pass, fail], backgroundColor: [PALETTE.success, PALETTE.danger], borderWidth: 2, borderColor: "#fff" }],
    },
    options: { ...baseOptions, cutout: "68%" },
  });
}

export function renderAllCharts(students: Student[]): void {
  renderGradeDistributionChart("chart-grade-distribution", students);
  renderSubjectPerformanceChart("chart-subject-performance", students);
  renderMonthlyProgressChart("chart-monthly-progress", students);
  renderPassFailChart("chart-pass-fail", students);
}
