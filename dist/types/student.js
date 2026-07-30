/**
 * Core domain types for EduTrack Pro.
 */
/** Column order used when reading/writing the Google Sheet. Keep in sync with the "Students" tab. */
export const SHEET_COLUMNS = [
    "id", // A
    "name", // B
    "gender", // C
    "className", // D
    "math", // E
    "science", // F
    "english", // G
    "computer", // H
    "total", // I
    "average", // J
    "percentage", // K
    "grade", // L
    "status", // M
    "lastUpdated", // N
];
export const SUBJECTS = ["math", "science", "english", "computer"];
