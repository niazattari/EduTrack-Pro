export function qs(selector, root = document) {
    const el = root.querySelector(selector);
    if (!el)
        throw new Error(`Element not found for selector: ${selector}`);
    return el;
}
export function qsa(selector, root = document) {
    return Array.from(root.querySelectorAll(selector));
}
export function el(tag, className, html) {
    const node = document.createElement(tag);
    if (className)
        node.className = className;
    if (html !== undefined)
        node.innerHTML = html;
    return node;
}
export function debounce(fn, waitMs) {
    let handle;
    return (...args) => {
        if (handle)
            clearTimeout(handle);
        handle = setTimeout(() => fn(...args), waitMs);
    };
}
export function escapeHtml(value) {
    return value.replace(/[&<>"']/g, (char) => {
        switch (char) {
            case "&":
                return "&amp;";
            case "<":
                return "&lt;";
            case ">":
                return "&gt;";
            case '"':
                return "&quot;";
            default:
                return "&#039;";
        }
    });
}
export function formatDate(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime()))
        return "--";
    return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}
