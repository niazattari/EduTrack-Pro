import { qs } from "../utils/dom.js";
import { renderIcons } from "../utils/toast.js";
export function renderStatCards(containerId, stats) {
    const container = qs(`#${containerId}`);
    const cards = [
        {
            label: "Total Students",
            value: String(stats.totalStudents),
            icon: "users",
            gradient: "grad-primary",
            hint: "Enrolled this term",
        },
        {
            label: "Average Performance",
            value: `${stats.averagePerformance}%`,
            icon: "trending-up",
            gradient: "grad-secondary",
            hint: "Across all subjects",
        },
        {
            label: "Top Performer",
            value: stats.topPerformer ? stats.topPerformer.name : "--",
            icon: "star",
            gradient: "grad-accent",
            hint: stats.topPerformer ? `${stats.topPerformer.percentage}% overall` : "No data yet",
        },
        {
            label: "Pass Rate",
            value: `${stats.passRate}%`,
            icon: "check-circle-2",
            gradient: "grad-success",
            hint: "50% or above",
        },
        {
            label: "Fail Rate",
            value: `${stats.failRate}%`,
            icon: "alert-triangle",
            gradient: "grad-danger",
            hint: "Below 50%",
        },
        {
            label: "Highest Marks",
            value: `${stats.highestMarks}`,
            icon: "trophy",
            gradient: "grad-warning",
            hint: "Out of 400",
        },
    ];
    container.innerHTML = cards
        .map((card, i) => `
      <div class="stat-card" style="--delay:${i * 60}ms">
        <div class="stat-card__icon ${card.gradient}"><i data-lucide="${card.icon}"></i></div>
        <div class="stat-card__body">
          <p class="stat-card__label">${card.label}</p>
          <p class="stat-card__value">${card.value}</p>
          <p class="stat-card__hint">${card.hint}</p>
        </div>
      </div>`)
        .join("");
    renderIcons();
}
