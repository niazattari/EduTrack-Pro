const THEME_KEY = "edutrack:theme";
export function initTheme() {
    const saved = window.localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
    const theme = saved || (prefersDark ? "dark" : "light");
    applyTheme(theme);
    const toggle = document.getElementById("theme-toggle");
    toggle?.addEventListener("click", () => {
        const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
        applyTheme(next);
        window.localStorage.setItem(THEME_KEY, next);
    });
}
function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const icon = document.querySelector("#theme-toggle i");
    icon?.setAttribute("data-lucide", theme === "dark" ? "sun" : "moon");
    window.lucide?.createIcons?.();
}
