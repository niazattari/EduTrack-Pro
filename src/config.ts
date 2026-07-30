/**
 * Central configuration.
 *
 * EduTrack Pro ships with a fully working local demo backend (LocalStorageService) so the
 * dashboard runs out of the box with zero setup. To point it at a real Google Sheet, deploy
 * the Apps Script in /apps-script/Code.gs as a Web App and paste its URL below (or set it via
 * localStorage at runtime -- see README.md "Connecting Google Sheets").
 */
export interface AppConfig {
  /** "sheets" uses the Google Apps Script Web App backend. "local" uses browser storage as a mock DB. */
  dataSource: "sheets" | "local";
  /** URL of the deployed Google Apps Script Web App (ends in /exec). Required when dataSource === "sheets". */
  googleSheetsWebAppUrl: string;
  appName: string;
}

function readOverride(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

const overrideUrl = readOverride("edutrack:sheetsUrl");
const overrideSource = readOverride("edutrack:dataSource");

export const config: AppConfig = {
  dataSource: (overrideSource as AppConfig["dataSource"]) || "local",
  googleSheetsWebAppUrl: overrideUrl || "",
  appName: "EduTrack Pro",
};
