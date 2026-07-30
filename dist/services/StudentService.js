import { config } from "../config.js";
import { LocalStorageService } from "./LocalStorageService.js";
import { GoogleSheetsService } from "./GoogleSheetsService.js";
let instance = null;
/** Returns the single active data-service instance, chosen by config.dataSource. */
export function getStudentService() {
    if (instance)
        return instance;
    instance = config.dataSource === "sheets" ? new GoogleSheetsService(config.googleSheetsWebAppUrl) : new LocalStorageService();
    return instance;
}
