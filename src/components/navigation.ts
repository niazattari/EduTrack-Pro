import { qs, qsa } from "../utils/dom.js";

export type PageId = "dashboard" | "students" | "leaderboard" | "analytics" | "settings";

const PAGE_TITLES: Record<PageId, string> = {
  dashboard: "Dashboard Overview",
  students: "Student Records",
  leaderboard: "Leaderboard",
  analytics: "Analytics",
  settings: "Settings",
};

let onNavigate: ((page: PageId) => void) | null = null;

export function initNavigation(handler: (page: PageId) => void): void {
  onNavigate = handler;

  qsa<HTMLElement>("[data-nav]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const page = link.dataset.nav as PageId;
      goToPage(page);
      closeSidebar();
    });
  });

  qs("#mobile-menu-toggle").addEventListener("click", () => {
    qs("#sidebar").classList.toggle("sidebar--open");
    qs("#sidebar-overlay").classList.toggle("sidebar-overlay--visible");
  });

  qs("#sidebar-overlay").addEventListener("click", closeSidebar);
}

function closeSidebar(): void {
  qs("#sidebar").classList.remove("sidebar--open");
  qs("#sidebar-overlay").classList.remove("sidebar-overlay--visible");
}

export function goToPage(page: PageId): void {
  qsa<HTMLElement>("[data-nav]").forEach((link) => link.classList.toggle("nav-link--active", link.dataset.nav === page));
  qsa<HTMLElement>("[data-page]").forEach((section) => {
    const active = section.dataset.page === page;
    section.classList.toggle("page--active", active);
  });
  qs("#page-title").textContent = PAGE_TITLES[page];
  window.scrollTo({ top: 0, behavior: "smooth" });
  onNavigate?.(page);
}
