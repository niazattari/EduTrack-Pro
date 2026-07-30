import type { Grade, Status, Student } from "../types/student.js";
import { qs, escapeHtml, formatDate } from "../utils/dom.js";
import { renderIcons } from "../utils/toast.js";
import { isTopPerformer } from "../utils/calculations.js";

type SortKey = "name" | "className" | "total" | "percentage" | "grade" | "status";

interface TableState {
  search: string;
  classFilter: string;
  gradeFilter: string;
  statusFilter: string;
  sortKey: SortKey;
  sortDir: "asc" | "desc";
  page: number;
  pageSize: number;
}

const state: TableState = {
  search: "",
  classFilter: "all",
  gradeFilter: "all",
  statusFilter: "all",
  sortKey: "name",
  sortDir: "asc",
  page: 1,
  pageSize: 8,
};

export type TableCallbacks = {
  onEdit: (student: Student) => void;
  onDelete: (student: Student) => void;
  onPrint: (student: Student) => void;
};

const GRADE_CLASS: Record<Grade, string> = {
  "A+": "grade-aplus",
  A: "grade-a",
  B: "grade-b",
  C: "grade-c",
  D: "grade-d",
  F: "grade-f",
};

export function resetTableState(): void {
  state.search = "";
  state.classFilter = "all";
  state.gradeFilter = "all";
  state.statusFilter = "all";
  state.page = 1;
}

export function setTableSearch(value: string): void {
  state.search = value;
  state.page = 1;
}

export function setTableFilter(kind: "class" | "grade" | "status", value: string): void {
  if (kind === "class") state.classFilter = value;
  if (kind === "grade") state.gradeFilter = value;
  if (kind === "status") state.statusFilter = value;
  state.page = 1;
}

export function setSort(key: SortKey): void {
  if (state.sortKey === key) {
    state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
  } else {
    state.sortKey = key;
    state.sortDir = "asc";
  }
}

function applyFilters(students: Student[]): Student[] {
  const q = state.search.trim().toLowerCase();
  return students.filter((s) => {
    const matchesSearch = !q || s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q) || s.className.toLowerCase().includes(q);
    const matchesClass = state.classFilter === "all" || s.className === state.classFilter;
    const matchesGrade = state.gradeFilter === "all" || s.grade === state.gradeFilter;
    const matchesStatus = state.statusFilter === "all" || s.status === (state.statusFilter as Status);
    return matchesSearch && matchesClass && matchesGrade && matchesStatus;
  });
}

function applySort(students: Student[]): Student[] {
  const dir = state.sortDir === "asc" ? 1 : -1;
  return [...students].sort((a, b) => {
    const av = a[state.sortKey];
    const bv = b[state.sortKey];
    if (typeof av === "number" && typeof bv === "number") return (av - bv) * dir;
    return String(av).localeCompare(String(bv)) * dir;
  });
}

export function getUniqueClasses(students: Student[]): string[] {
  return Array.from(new Set(students.map((s) => s.className))).sort();
}

export function renderStudentTable(containerId: string, allStudents: Student[], callbacks: TableCallbacks): void {
  const container = qs(containerId.startsWith("#") ? containerId : `#${containerId}`);
  const filtered = applySort(applyFilters(allStudents));
  const totalPages = Math.max(1, Math.ceil(filtered.length / state.pageSize));
  state.page = Math.min(state.page, totalPages);
  const start = (state.page - 1) * state.pageSize;
  const pageRows = filtered.slice(start, start + state.pageSize);

  const sortIndicator = (key: SortKey) => (state.sortKey === key ? (state.sortDir === "asc" ? "▲" : "▼") : "");

  container.innerHTML = `
    <div class="table-scroll">
      <table class="data-table">
        <thead>
          <tr>
            <th data-sort="name">Student ${sortIndicator("name")}</th>
            <th data-sort="className">Class ${sortIndicator("className")}</th>
            <th>Subjects</th>
            <th data-sort="total">Total ${sortIndicator("total")}</th>
            <th data-sort="percentage">Percentage ${sortIndicator("percentage")}</th>
            <th data-sort="grade">Grade ${sortIndicator("grade")}</th>
            <th data-sort="status">Status ${sortIndicator("status")}</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${
            pageRows.length
              ? pageRows.map((s) => rowHtml(s)).join("")
              : `<tr><td colspan="8" class="empty-row">No students match your search or filters.</td></tr>`
          }
        </tbody>
      </table>
    </div>
    <div class="table-footer">
      <p class="table-footer__count">Showing ${pageRows.length ? start + 1 : 0}-${start + pageRows.length} of ${filtered.length} students</p>
      <div class="pagination">
        <button class="pg-btn" data-page="prev" ${state.page <= 1 ? "disabled" : ""}><i data-lucide="chevron-left"></i></button>
        <span class="pagination__label">Page ${state.page} of ${totalPages}</span>
        <button class="pg-btn" data-page="next" ${state.page >= totalPages ? "disabled" : ""}><i data-lucide="chevron-right"></i></button>
      </div>
    </div>
  `;

  // Sorting
  container.querySelectorAll<HTMLElement>("[data-sort]").forEach((th) => {
    th.addEventListener("click", () => {
      setSort(th.dataset.sort as SortKey);
      renderStudentTable(containerId, allStudents, callbacks);
    });
  });

  // Pagination
  container.querySelectorAll<HTMLButtonElement>("[data-page]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.page += btn.dataset.page === "next" ? 1 : -1;
      renderStudentTable(containerId, allStudents, callbacks);
    });
  });

  // Row actions
  container.querySelectorAll<HTMLButtonElement>("[data-action]").forEach((btn) => {
    const id = btn.dataset.id!;
    const student = allStudents.find((s) => s.id === id);
    if (!student) return;
    if (btn.dataset.action === "edit") btn.addEventListener("click", () => callbacks.onEdit(student));
    if (btn.dataset.action === "delete") btn.addEventListener("click", () => callbacks.onDelete(student));
    if (btn.dataset.action === "print") btn.addEventListener("click", () => callbacks.onPrint(student));
  });

  renderIcons();
}

function rowHtml(s: Student): string {
  const top = isTopPerformer(s.percentage);
  return `
    <tr class="${top ? "row--top" : ""}">
      <td>
        <div class="student-cell">
          <div class="student-avatar">${initials(s.name)}</div>
          <div>
            <p class="student-cell__name">${escapeHtml(s.name)} ${top ? '<i data-lucide="star" class="top-star" title="Top performer"></i>' : ""}</p>
            <p class="student-cell__meta">${s.id} · ${s.gender} · Updated ${formatDate(s.lastUpdated)}</p>
          </div>
        </div>
      </td>
      <td>${escapeHtml(s.className)}</td>
      <td class="subject-mini">
        <span title="Math">M ${s.math}</span>
        <span title="Science">S ${s.science}</span>
        <span title="English">E ${s.english}</span>
        <span title="Computer">C ${s.computer}</span>
      </td>
      <td>${s.total}</td>
      <td>${s.percentage}%</td>
      <td><span class="grade-badge ${GRADE_CLASS[s.grade]}">${s.grade}</span></td>
      <td><span class="status-badge status-badge--${s.status.toLowerCase()}">${s.status}</span></td>
      <td>
        <div class="row-actions">
          <button class="icon-btn" data-action="edit" data-id="${s.id}" title="Edit"><i data-lucide="pencil"></i></button>
          <button class="icon-btn" data-action="print" data-id="${s.id}" title="Print report card"><i data-lucide="printer"></i></button>
          <button class="icon-btn icon-btn--danger" data-action="delete" data-id="${s.id}" title="Delete"><i data-lucide="trash-2"></i></button>
        </div>
      </td>
    </tr>
  `;
}

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]!.toUpperCase())
    .join("");
}
