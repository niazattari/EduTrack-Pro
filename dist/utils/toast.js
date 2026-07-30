let container = null;
function getContainer() {
    if (container)
        return container;
    const el = document.createElement("div");
    el.className = "toast-stack";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    document.body.appendChild(el);
    container = el;
    return el;
}
const ICONS = {
    success: "check-circle",
    error: "alert-circle",
    info: "info",
};
export function showToast(message, type = "info", timeoutMs = 3800) {
    const stack = getContainer();
    const toast = document.createElement("div");
    toast.className = `toast toast--${type}`;
    toast.innerHTML = `
    <i data-lucide="${ICONS[type]}" class="toast__icon"></i>
    <span class="toast__message"></span>
    <button class="toast__close" aria-label="Dismiss notification"><i data-lucide="x"></i></button>
  `;
    toast.querySelector(".toast__message").textContent = message;
    const remove = () => {
        toast.classList.add("toast--leaving");
        setTimeout(() => toast.remove(), 220);
    };
    toast.querySelector(".toast__close").addEventListener("click", remove);
    stack.appendChild(toast);
    renderIcons();
    requestAnimationFrame(() => toast.classList.add("toast--visible"));
    setTimeout(remove, timeoutMs);
}
/** Re-runs lucide icon replacement. Called after any DOM update that adds new data-lucide elements. */
export function renderIcons() {
    const lucide = window.lucide;
    if (lucide?.createIcons)
        lucide.createIcons();
}
