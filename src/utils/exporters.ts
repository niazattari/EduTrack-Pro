import type { Student } from "../types/student.js";
import { SHEET_COLUMNS } from "../types/student.js";

export function exportStudentsToCsv(students: Student[], filename = "edutrack-students.csv"): void {
  const header = SHEET_COLUMNS.join(",");
  const rows = students.map((s) =>
    SHEET_COLUMNS.map((col) => {
      const value = String((s as unknown as Record<string, unknown>)[col] ?? "");
      return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
    }).join(",")
  );
  const csv = [header, ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/** Opens the browser print dialog focused on a single student's report card. */
export function printReportCard(student: Student, schoolName: string): void {
  const win = window.open("", "_blank", "width=720,height=900");
  if (!win) return;
  win.document.write(`
    <html>
      <head>
        <title>Report Card - ${student.name}</title>
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; padding: 40px; color: #0f172a; }
          h1 { color: #4F46E5; margin-bottom: 0; }
          .muted { color: #64748b; margin-top: 4px; }
          table { width: 100%; border-collapse: collapse; margin-top: 24px; }
          th, td { border: 1px solid #e2e8f0; padding: 10px 14px; text-align: left; }
          th { background: #f8fafc; }
          .status { font-weight: 700; }
          .pass { color: #22C55E; }
          .fail { color: #EF4444; }
        </style>
      </head>
      <body>
        <h1>${schoolName}</h1>
        <p class="muted">Official Student Report Card</p>
        <table>
          <tr><th>Student ID</th><td>${student.id}</td><th>Class</th><td>${student.className}</td></tr>
          <tr><th>Name</th><td>${student.name}</td><th>Gender</th><td>${student.gender}</td></tr>
        </table>
        <table>
          <thead><tr><th>Subject</th><th>Marks (out of 100)</th></tr></thead>
          <tbody>
            <tr><td>Math</td><td>${student.math}</td></tr>
            <tr><td>Science</td><td>${student.science}</td></tr>
            <tr><td>English</td><td>${student.english}</td></tr>
            <tr><td>Computer</td><td>${student.computer}</td></tr>
          </tbody>
        </table>
        <table>
          <tr><th>Total</th><td>${student.total}</td><th>Average</th><td>${student.average}</td></tr>
          <tr><th>Percentage</th><td>${student.percentage}%</td><th>Grade</th><td>${student.grade}</td></tr>
          <tr><th>Status</th><td class="status ${student.status.toLowerCase()}">${student.status}</td><th>Last Updated</th><td>${student.lastUpdated.slice(0, 10)}</td></tr>
        </table>
      </body>
    </html>
  `);
  win.document.close();
  win.focus();
  win.print();
}
