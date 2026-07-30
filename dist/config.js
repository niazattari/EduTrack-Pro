function readOverride(key) {
    try {
        return window.localStorage.getItem(key);
    }
    catch {
        return null;
    }
}
const overrideUrl = readOverride("edutrack:sheetsUrl");
const overrideSource = readOverride("edutrack:dataSource");
export const config = {
    dataSource: overrideSource || "local",
    googleSheetsWebAppUrl: overrideUrl || "",
    appName: "EduTrack Pro",
};
