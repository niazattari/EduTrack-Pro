import type { Student } from "../types/student.js";
import { qs, escapeHtml } from "../utils/dom.js";
import { renderIcons } from "../utils/toast.js";
import { rankStudents } from "../utils/stats.js";
import { isTopPerformer } from "../utils/calculations.js";

const MEDALS = ["🥇", "🥈", "🥉"];
const MEDAL_CLASS = ["medal--gold", "medal--silver", "medal--bronze"];

export function renderLeaderboard(containerId: string, students: Student[]): void {
  const container = qs(`#${containerId}`);
  const ranked = rankStudents(students);

  if (!ranked.length) {
    container.innerHTML = `<p class="empty-state">No students yet -- add one to build the leaderboard.</p>`;
    return;
  }

  const podium = ranked.slice(0, 3);
  const rest = ranked.slice(3);

  container.innerHTML = `
    <div class="podium">
      ${podium
        .map(
          (s, i) => `
        <div class="podium-card ${MEDAL_CLASS[i]}">
          <div class="podium-card__medal">${MEDALS[i]}</div>
          <div class="student-avatar student-avatar--lg">${initials(s.name)}</div>
          <p class="podium-card__name">${escapeHtml(s.name)}</p>
          <p class="podium-card__class">${escapeHtml(s.className)}</p>
          <div class="podium-card__stats">
            <span><strong>${s.total}</strong> total</span>
            <span><strong>${s.percentage}%</strong> avg</span>
            <span class="grade-badge grade-${s.grade.toLowerCase().replace("+", "plus")}">${s.grade}</span>
          </div>
        </div>`
        )
        .join("")}
    </div>
    <div class="rank-list">
      ${rest
        .map(
          (s, i) => `
        <div class="rank-row ${isTopPerformer(s.percentage) ? "rank-row--top" : ""}">
          <span class="rank-row__position">#${i + 4}</span>
          <div class="student-avatar">${initials(s.name)}</div>
          <div class="rank-row__info">
            <p class="rank-row__name">${escapeHtml(s.name)} ${isTopPerformer(s.percentage) ? '<i data-lucide="star" class="top-star"></i>' : ""}</p>
            <p class="rank-row__class">${escapeHtml(s.className)}</p>
          </div>
          <span class="rank-row__total">${s.total} pts</span>
          <span class="rank-row__pct">${s.percentage}%</span>
          <span class="grade-badge grade-${s.grade.toLowerCase().replace("+", "plus")}">${s.grade}</span>
        </div>`
        )
        .join("")}
    </div>
  `;
  renderIcons();
}

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]!.toUpperCase())
    .join("");
}
