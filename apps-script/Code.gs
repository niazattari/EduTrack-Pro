/**
 * EduTrack Pro — Google Apps Script backend.
 *
 * Deploy this as a Web App (Deploy > New deployment > Web app) bound to a spreadsheet
 * that has a tab named "Students" with the header row described in README.md.
 *
 * Execute as: Me
 * Who has access: Anyone (or "Anyone with Google account" if you want to restrict it)
 *
 * After deploying, copy the /exec URL into EduTrack Pro's Settings page (or into
 * src/config.ts as GOOGLE_SHEETS_WEB_APP_URL before building).
 */

const SHEET_NAME = "Students";
const HEADERS = [
  "id", "name", "gender", "className", "math", "science", "english", "computer",
  "total", "average", "percentage", "grade", "status", "lastUpdated",
];
const SUBJECTS = ["math", "science", "english", "computer"];
const MAX_MARKS_PER_SUBJECT = 100;

function doGet(e) {
  const action = e.parameter.action;
  try {
    if (action === "list") return respond(true, readAllStudents());
    if (action === "get") return respond(true, findStudent(e.parameter.id));
    if (action === "search") return respond(true, searchStudents(e.parameter.q || ""));
    return respond(false, null, "Unknown action: " + action);
  } catch (err) {
    return respond(false, null, String(err));
  }
}

function doPost(e) {
  const action = e.parameter.action;
  try {
    const body = JSON.parse(e.postData.contents || "{}");
    if (action === "add") return respond(true, addStudent(body));
    if (action === "update") return respond(true, updateStudent(body.id, body));
    if (action === "delete") return respond(true, deleteStudent(body.id));
    return respond(false, null, "Unknown action: " + action);
  } catch (err) {
    return respond(false, null, String(err));
  }
}

/* ---------------- Sheet helpers ---------------- */

function getSheet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error('Sheet tab "Students" was not found.');
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
  }
  return sheet;
}

function readAllStudents() {
  const sheet = getSheet();
  const values = sheet.getDataRange().getValues();
  const [header, ...rows] = values;
  return rows.filter((row) => row[0]).map((row) => rowToStudent(row));
}

function rowToStudent(row) {
  const student = {};
  HEADERS.forEach((key, i) => (student[key] = row[i]));
  return student;
}

function studentToRow(student) {
  return HEADERS.map((key) => student[key]);
}

function findStudent(id) {
  const student = readAllStudents().find((s) => s.id === id);
  if (!student) throw new Error("Student " + id + " not found.");
  return student;
}

function searchStudents(query) {
  const q = String(query).toLowerCase();
  return readAllStudents().filter(
    (s) =>
      String(s.name).toLowerCase().indexOf(q) !== -1 ||
      String(s.className).toLowerCase().indexOf(q) !== -1 ||
      String(s.id).toLowerCase().indexOf(q) !== -1
  );
}

/* ---------------- Calculations (mirrors src/utils/calculations.ts) ---------------- */

function deriveComputedFields(input) {
  const total = SUBJECTS.reduce((sum, subject) => sum + Number(input[subject] || 0), 0);
  const average = round1(total / SUBJECTS.length);
  const percentage = round1((total / (MAX_MARKS_PER_SUBJECT * SUBJECTS.length)) * 100);
  const grade = calculateGrade(percentage);
  const status = percentage >= 50 ? "PASS" : "FAIL";
  return { total, average, percentage, grade, status };
}

function calculateGrade(percentage) {
  if (percentage >= 90) return "A+";
  if (percentage >= 80) return "A";
  if (percentage >= 70) return "B";
  if (percentage >= 60) return "C";
  if (percentage >= 50) return "D";
  return "F";
}

function round1(value) {
  return Math.round(value * 10) / 10;
}

function validateInput(input) {
  if (!input || !String(input.name || "").trim()) throw new Error("Student name is required.");
  if (!String(input.className || "").trim()) throw new Error("Class is required.");
  SUBJECTS.forEach((subject) => {
    const value = Number(input[subject]);
    if (Number.isNaN(value) || value < 0 || value > MAX_MARKS_PER_SUBJECT) {
      throw new Error(subject + " must be a number between 0 and 100.");
    }
  });
}

/* ---------------- Mutations ---------------- */

function addStudent(input) {
  validateInput(input);
  const sheet = getSheet();
  const id = "STU-" + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyMMddHHmmss");
  const student = Object.assign(
    { id: id, name: input.name, gender: input.gender || "Female", className: input.className },
    pickMarks(input),
    deriveComputedFields(input),
    { lastUpdated: new Date().toISOString() }
  );
  sheet.appendRow(studentToRow(student));
  return student;
}

function updateStudent(id, input) {
  validateInput(input);
  const sheet = getSheet();
  const values = sheet.getDataRange().getValues();
  for (let r = 1; r < values.length; r++) {
    if (values[r][0] === id) {
      const student = Object.assign(
        { id: id, name: input.name, gender: input.gender || "Female", className: input.className },
        pickMarks(input),
        deriveComputedFields(input),
        { lastUpdated: new Date().toISOString() }
      );
      sheet.getRange(r + 1, 1, 1, HEADERS.length).setValues([studentToRow(student)]);
      return student;
    }
  }
  throw new Error("Student " + id + " not found.");
}

function deleteStudent(id) {
  const sheet = getSheet();
  const values = sheet.getDataRange().getValues();
  for (let r = 1; r < values.length; r++) {
    if (values[r][0] === id) {
      sheet.deleteRow(r + 1);
      return null;
    }
  }
  throw new Error("Student " + id + " not found.");
}

function pickMarks(input) {
  const marks = {};
  SUBJECTS.forEach((subject) => (marks[subject] = Number(input[subject])));
  return marks;
}

/* ---------------- Response helper ---------------- */

function respond(ok, data, error) {
  const payload = { ok: ok };
  if (data !== undefined) payload.data = data;
  if (error) payload.error = error;
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}
