import type { ApiResult, Student, StudentInput } from "../types/student.js";
import type { IStudentService } from "./IStudentService.js";

/**
 * Talks to a Google Sheet through a Google Apps Script Web App (see /apps-script/Code.gs).
 * The Apps Script exposes a small JSON REST-style API over doGet/doPost so this class never
 * touches Google credentials directly -- the deployed script runs under the sheet owner's
 * identity, which is the supported way to read/write Sheets from a static front end.
 *
 * Every method degrades to a typed { ok: false, error } result instead of throwing, so the UI
 * can always show a friendly toast rather than an unhandled exception.
 */
export class GoogleSheetsService implements IStudentService {
  constructor(private readonly webAppUrl: string) {
    if (!webAppUrl) {
      console.warn("GoogleSheetsService created without a Web App URL. All calls will fail.");
    }
  }

  async getAll(): Promise<ApiResult<Student[]>> {
    return this.request<Student[]>("GET", "list");
  }

  async getById(id: string): Promise<ApiResult<Student>> {
    return this.request<Student>("GET", "get", { id });
  }

  async add(input: StudentInput): Promise<ApiResult<Student>> {
    return this.request<Student>("POST", "add", undefined, input);
  }

  async update(id: string, input: StudentInput): Promise<ApiResult<Student>> {
    return this.request<Student>("POST", "update", undefined, { id, ...input });
  }

  async remove(id: string): Promise<ApiResult<void>> {
    return this.request<void>("POST", "delete", undefined, { id });
  }

  async search(query: string): Promise<ApiResult<Student[]>> {
    return this.request<Student[]>("GET", "search", { q: query });
  }

  private async request<T>(
    method: "GET" | "POST",
    action: string,
    params?: Record<string, string>,
    body?: unknown
  ): Promise<ApiResult<T>> {
    if (!this.webAppUrl) {
      return { ok: false, error: "Google Sheets is not configured. Set a Web App URL in Settings." };
    }
    try {
      const url = new URL(this.webAppUrl);
      url.searchParams.set("action", action);
      if (params) {
        for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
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

      const payload = (await response.json()) as ApiResult<T>;
      return payload;
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : "Network error contacting Google Sheets." };
    }
  }
}
