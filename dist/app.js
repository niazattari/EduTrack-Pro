import { getStudentService } from "./services/StudentService.js";
import { config } from "./config.js";
import { computeDashboardStats } from "./utils/stats.js";
import { renderStatCards } from "./components/statCards.js";
import { renderAllCharts } from "./charts/charts.js";
import { getUniqueClasses, renderStudentTable, resetTableState, setTableFilter, setTableSearch } from "./components/studentTable.js";
import { initStudentForm, openStudentModal } from "./components/studentForm.js";
import { renderLeaderboard } from "./components/leaderboard.js";
import { renderAnalytics } from "./components/analytics.js";
import { initNavigation, goToPage } from "./components/navigation.js";
import { initTheme } from "./components/theme.js";
import { renderIcons, showToast } from "./utils/toast.js";
import { debounce, qs, qsa } from "./utils/dom.js";
import { exportStudentsToCsv, printReportCard } from "./utils/exporters.js";
const service = getStudentService();
let students = [];
let isLoading = false;
async function loadStudents(showSpinner = true) {
    if (showSpinner)
        setLoading(true);
    const result = await service.getAll();
    setLoading(false);
    if (!result.ok || !result.data) {
        showToast(result.error ?? "Could not load students.", "error");
        students = [];
    }
    else {
        students = result.data;
    }
    renderCurrentPage();
}
function setLoading(loading) {
    isLoading = loading;
    qs("#global-loader").classList.toggle("is-visible", loading);
}
function renderCurrentPage() {
    const activePage = qs("[data-page].page--active").dataset.page ?? "dashboard";
    renderPage(activePage);
}
function renderPage(page) {
    if (page === "dashboard") {
        renderStatCards("stat-cards", computeDashboardStats(students));
        renderAllCharts(students);
    }
    if (page === "students") {
        populateClassFilter();
        renderStudentTable("student-table", students, tableCallbacks);
    }
    if (page === "leaderboard") {
        renderLeaderboard("leaderboard-container", students);
    }
    if (page === "analytics") {
        renderAnalytics("analytics-container", students);
    }
}
const tableCallbacks = {
    onEdit: (student) => openStudentModal("edit", (input) => saveStudent(input, student.id), student),
    onDelete: (student) => confirmDelete(student),
    onPrint: (student) => printReportCard(student, config.appName),
};
async function saveStudent(input, editingId) {
    const result = editingId ? await service.update(editingId, input) : await service.add(input);
    if (result.ok) {
        await loadStudents(false);
        goToPage("students");
    }
    return result.ok;
}
async function confirmDelete(student) {
    const confirmed = window.confirm(`Delete ${student.name}? This cannot be undone.`);
    if (!confirmed)
        return;
    const result = await service.remove(student.id);
    if (result.ok) {
        showToast(`${student.name} was deleted.`, "success");
        await loadStudents(false);
    }
    else {
        showToast(result.error ?? "Could not delete student.", "error");
    }
}
function populateClassFilter() {
    const select = qs("#filter-class");
    const classes = getUniqueClasses(students);
    const current = select.value || "all";
    select.innerHTML = `<option value="all">All classes</option>${classes.map((c) => `<option value="${c}">${c}</option>`).join("")}`;
    select.value = classes.includes(current) ? current : "all";
}
function wireGlobalControls() {
    qs("#btn-add-student").addEventListener("click", () => openStudentModal("add", (input) => saveStudent(input)));
    qsa("[data-add-student]").forEach((btn) => btn.addEventListener("click", () => openStudentModal("add", (input) => saveStudent(input))));
    qs("#btn-refresh").addEventListener("click", () => loadStudents());
    const headerSearch = qs("#header-search");
    headerSearch.addEventListener("input", debounce(() => {
        setTableSearch(headerSearch.value);
        goToPage("students");
    }, 250));
    const tableSearch = qs("#table-search");
    tableSearch.addEventListener("input", debounce(() => {
        setTableSearch(tableSearch.value);
        renderStudentTable("student-table", students, tableCallbacks);
    }, 200));
    qs("#filter-class").addEventListener("change", (e) => {
        setTableFilter("class", e.target.value);
        renderStudentTable("student-table", students, tableCallbacks);
    });
    qs("#filter-grade").addEventListener("change", (e) => {
        setTableFilter("grade", e.target.value);
        renderStudentTable("student-table", students, tableCallbacks);
    });
    qs("#filter-status").addEventListener("change", (e) => {
        setTableFilter("status", e.target.value);
        renderStudentTable("student-table", students, tableCallbacks);
    });
    qs("#btn-clear-filters").addEventListener("click", () => {
        resetTableState();
        qs("#table-search").value = "";
        qs("#filter-class").value = "all";
        qs("#filter-grade").value = "all";
        qs("#filter-status").value = "all";
        renderStudentTable("student-table", students, tableCallbacks);
    });
    qs("#btn-export-csv").addEventListener("click", () => {
        exportStudentsToCsv(students);
        showToast("Exported students to CSV.", "success");
    });
    const dataSourceForm = qs("#settings-form");
    dataSourceForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const formData = new FormData(dataSourceForm);
        const dataSource = String(formData.get("dataSource"));
        const sheetsUrl = String(formData.get("sheetsUrl") || "").trim();
        window.localStorage.setItem("edutrack:dataSource", dataSource);
        window.localStorage.setItem("edutrack:sheetsUrl", sheetsUrl);
        showToast("Settings saved. Reloading with the new data source...", "success");
        setTimeout(() => window.location.reload(), 900);
    });
    qs("#settings-datasource-sheets").addEventListener("change", updateSettingsUrlVisibility);
    qs("#settings-datasource-local").addEventListener("change", updateSettingsUrlVisibility);
}
function updateSettingsUrlVisibility() {
    const isSheets = qs("#settings-datasource-sheets").checked;
    qs("#settings-url-field").classList.toggle("is-hidden", !isSheets);
}
function hydrateSettingsForm() {
    qs(config.dataSource === "sheets" ? "#settings-datasource-sheets" : "#settings-datasource-local").checked = true;
    qs("#settings-url-input").value = config.googleSheetsWebAppUrl;
    qs("#settings-active-source").textContent = config.dataSource === "sheets" ? "Google Sheets" : "Local demo storage";
    updateSettingsUrlVisibility();
}
async function bootstrap() {
    initTheme();
    initStudentForm();
    initNavigation((page) => renderPage(page));
    wireGlobalControls();
    hydrateSettingsForm();
    renderIcons();
    goToPage("dashboard");
    await loadStudents();
}
document.addEventListener("DOMContentLoaded", bootstrap);
