import { config } from "../config.js";
import type { IStudentService } from "./IStudentService.js";
import { LocalStorageService } from "./LocalStorageService.js";
import { GoogleSheetsService } from "./GoogleSheetsService.js";

let instance: IStudentService | null = null;

/** Returns the single active data-service instance, chosen by config.dataSource. */
export function getStudentService(): IStudentService {
  if (instance) return instance;
  instance = config.dataSource === "sheets" ? new GoogleSheetsService(config.googleSheetsWebAppUrl) : new LocalStorageService();
  return instance;
}
