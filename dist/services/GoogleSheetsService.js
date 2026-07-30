/**
 * Talks to a Google Sheet through a Google Apps Script Web App (see /apps-script/Code.gs).
 * The Apps Script exposes a small JSON REST-style API over doGet/doPost so this class never
 * touches Google credentials directly -- the deployed script runs under the sheet owner's
 * identity, which is the supported way to read/write Sheets from a static front end.
 *
 * Every method degrades to a typed { ok: false, error } result instead of throwing, so the UI
 * can always show a friendly toast rather than an unhandled exception.
 */
export class GoogleSheetsService {
    constructor(webAppUrl) {
        this.webAppUrl = webAppUrl;
        if (!webAppUrl) {
            console.warn("GoogleSheetsService created without a Web App URL. All calls will fail.");
        }
    }
    async getAll() {
        return this.request("GET", "list");
    }
    async getById(id) {
        return this.request("GET", "get", { id });
    }
    async add(input) {
        return this.request("POST", "add", undefined, input);
    }
    async update(id, input) {
        return this.request("POST", "update", undefined, { id, ...input });
    }
    async remove(id) {
        return this.request("POST", "delete", undefined, { id });
    }
    async search(query) {
        return this.request("GET", "search", { q: query });
    }
    async request(method, action, params, body) {
        if (!this.webAppUrl) {
            return { ok: false, error: "Google Sheets is not configured. Set a Web App URL in Settings." };
        }
        try {
            const url = new URL(this.webAppUrl);
            url.searchParams.set("action", action);
            if (params) {
                for (const [key, value] of Object.entries(params))
                    url.searchParams.set(key, value);
            }
            const response = await fetch(url.toString(), {
                method,
                headers: body ? { "Content-Type": "text/plain;charset=utf-8" } : undefined,
                // Apps Script Web Apps require a simple request (no preflight), so JSON is sent as
                // text/plain and parsed with JSON.parse() on the server side -- see Code.gs doPost().
                body: body ? JSON.stringify(body) : undefined,
            });
            if (!response.ok) {
                return { ok: false, error: `Google Sheets request failed (HTTP ${response.status}).` };
            }
            const payload = (await response.json());
            return payload;
        }
        catch (err) {
            return { ok: false, error: err instanceof Error ? err.message : "Network error contacting Google Sheets." };
        }
    }
}
