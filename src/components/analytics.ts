import type { Student } from "../types/student.js";
import { SUBJECTS } from "../types/student.js";
import { qs, escapeHtml } from "../utils/dom.js";
import { renderIcons } from "../utils/toast.js";
import { rankStudents, subjectTopper } from "../utils/stats.js";

const SUBJECT_LABELS: Record<string, string> = { math: "Math", science: "Science", english: "English", computer: "Computer" };

export function renderAnalytics(containerId: string, students: Student[]): void {
  const container = qs(`#${containerId}`);
  if (!students.length) {
    container.innerHTML = `<p class="empty-state">Add students to unlock analytics.</p>`;
    return;
  }

  const percentages = students.map((s) => s.percentage);
  const highest = Math.max(...percentages);
  const lowest = Math.min(...percentages);
  const avg = Math.round((percentages.reduce((a, b) => a + b, 0) / percentages.length) * 10) / 10;
  const passCount = students.filter((s) => s.status === "PASS").length;
  const passPct = Math.round((passCount / students.length) * 1000) / 10;
  const failPct = Math.round((100 - passPct) * 10) / 10;
  const top10 = rankStudents(students).slice(0, 10);

  container.innerHTML = `
    <div class="analytics-grid">
      ${insightTile("arrow-up-circle", "Highest Score", `${highest}%`, "grad-success")}
      ${insightTile("arrow-down-circle", "Lowest Score", `${lowest}%`, "grad-danger")}
      ${insightTile("gauge", "Average Class Score", `${avg}%`, "grad-primary")}
      ${insightTile("check-circle-2", "Pass Percentage", `${passPct}%`, "grad-success")}
      ${insightTile("alert-triangle", "Fail Percentage", `${failPct}%`, "grad-warning")}
    </div>

    <div class="analytics-columns">
      <div class="panel">
        <h4><i data-lucide="award"></i> Subject-wise Toppers</h4>
        <ul class="topper-list">
          ${SUBJECTS.map((subject) => {
            const topper = subjectTopper(students, subject);
            return `<li>
              <span class="topper-subject">${SUBJECT_LABELS[subject]}</span>
              <span class="topper-name">${topper ? escapeHtml(topper.name) : "--"}</span>
              <span class="topper-score">${topper ? topper[subject] : "--"}</span>
            </li>`;
          }).join("")}
        </ul>
      </div>

      <div class="panel">
        <h4><i data-lucide="list-ordered"></i> Top 10 Students</h4>
        <ol class="top10-list">
          ${top10
            .map(
              (s, i) => `<li>
                <span class="top10-rank">${i + 1}</span>
                <span class="top10-name">${escapeHtml(s.name)}</span>
                <span class="top10-pct">${s.percentage}%</span>
              </li>`
            )
            .join("")}
        </ol>
      </div>
    </div>
  `;
  renderIcons();
}

function insightTile(icon: string, label: string, value: string, gradient: string): string {
  return `
    <div class="insight-tile">
      <div class="insight-tile__icon ${gradient}"><i data-lucide="${icon}"></i></div>
      <div>
        <p class="insight-tile__label">${label}</p>
        <p class="insight-tile__value">${value}</p>
      </div>
    </div>
  `;
}
