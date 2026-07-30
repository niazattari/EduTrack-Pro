import type { Gender, Student, StudentInput } from "../types/student.js";
import { qs } from "../utils/dom.js";
import { renderIcons, showToast } from "../utils/toast.js";
import { MAX_MARKS_PER_SUBJECT } from "../utils/calculations.js";

export type StudentFormSubmit = (input: StudentInput) => Promise<boolean>;

let submitHandler: StudentFormSubmit | null = null;
let editingId: string | null = null;

function modalRoot(): HTMLElement {
  return qs("#student-modal");
}

export function initStudentForm(): void {
  const root = modalRoot();
  root.innerHTML = `
    <div class="modal__backdrop" data-close></div>
    <div class="modal__panel" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal__header">
        <h3 id="modal-title"><i data-lucide="user-plus"></i> <span data-role="title">Add Student</span></h3>
        <button class="icon-btn" data-close aria-label="Close"><i data-lucide="x"></i></button>
      </div>
      <form id="student-form" class="student-form" novalidate>
        <div class="form-grid">
          <label class="form-field">
            <span>Student Name</span>
            <input type="text" name="name" placeholder="e.g. Ayesha Khan" required maxlength="80" />
            <small class="field-error" data-error="name"></small>
          </label>
          <label class="form-field">
            <span>Gender</span>
            <select name="gender" required>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
            </select>
          </label>
          <label class="form-field">
            <span>Class</span>
            <input type="text" name="className" placeholder="e.g. 10-A" required maxlength="20" />
            <small class="field-error" data-error="className"></small>
          </label>
          <div class="form-field form-field--spacer"></div>
          <label class="form-field">
            <span>Math Marks</span>
            <input type="number" name="math" min="0" max="${MAX_MARKS_PER_SUBJECT}" required />
            <small class="field-error" data-error="math"></small>
          </label>
          <label class="form-field">
            <span>Science Marks</span>
            <input type="number" name="science" min="0" max="${MAX_MARKS_PER_SUBJECT}" required />
            <small class="field-error" data-error="science"></small>
          </label>
          <label class="form-field">
            <span>English Marks</span>
            <input type="number" name="english" min="0" max="${MAX_MARKS_PER_SUBJECT}" required />
            <small class="field-error" data-error="english"></small>
          </label>
          <label class="form-field">
            <span>Computer Marks</span>
            <input type="number" name="computer" min="0" max="${MAX_MARKS_PER_SUBJECT}" required />
            <small class="field-error" data-error="computer"></small>
          </label>
        </div>
        <div class="modal__footer">
          <button type="button" class="btn btn--ghost" data-close>Cancel</button>
          <button type="submit" class="btn btn--primary" id="student-form-submit">
            <i data-lucide="save"></i> <span data-role="submit-label">Save Student</span>
          </button>
        </div>
      </form>
    </div>
  `;

  root.querySelectorAll<HTMLElement>("[data-close]").forEach((btn) => btn.addEventListener("click", closeStudentModal));

  qs<HTMLFormElement>("#student-form", root).addEventListener("submit", handleSubmit);
  renderIcons();
}

export function openStudentModal(mode: "add" | "edit", onSubmit: StudentFormSubmit, student?: Student): void {
  submitHandler = onSubmit;
  editingId = student?.id ?? null;
  const root = modalRoot();
  const form = qs<HTMLFormElement>("#student-form", root);
  form.reset();
  clearErrors(form);

  qs("[data-role='title']", root).textContent = mode === "add" ? "Add Student" : "Edit Student";
  qs("[data-role='submit-label']", root).textContent = mode === "add" ? "Save Student" : "Update Student";

  if (student) {
    (form.elements.namedItem("name") as HTMLInputElement).value = student.name;
    (form.elements.namedItem("gender") as HTMLSelectElement).value = student.gender;
    (form.elements.namedItem("className") as HTMLInputElement).value = student.className;
    (form.elements.namedItem("math") as HTMLInputElement).value = String(student.math);
    (form.elements.namedItem("science") as HTMLInputElement).value = String(student.science);
    (form.elements.namedItem("english") as HTMLInputElement).value = String(student.english);
    (form.elements.namedItem("computer") as HTMLInputElement).value = String(student.computer);
  }

  root.classList.add("modal--open");
  document.body.classList.add("no-scroll");
  requestAnimationFrame(() => qs<HTMLInputElement>("input[name='name']", root).focus());
}

export function closeStudentModal(): void {
  modalRoot().classList.remove("modal--open");
  document.body.classList.remove("no-scroll");
  submitHandler = null;
  editingId = null;
}

function clearErrors(form: HTMLFormElement): void {
  form.querySelectorAll<HTMLElement>(".field-error").forEach((e) => (e.textContent = ""));
  form.querySelectorAll<HTMLElement>(".form-field--invalid").forEach((e) => e.classList.remove("form-field--invalid"));
}

function setError(form: HTMLFormElement, field: string, message: string): void {
  const small = form.querySelector<HTMLElement>(`[data-error="${field}"]`);
  if (small) small.textContent = message;
  small?.closest(".form-field")?.classList.add("form-field--invalid");
}

function validate(form: HTMLFormElement): StudentInput | null {
  clearErrors(form);
  const data = new FormData(form);
  const name = String(data.get("name") ?? "").trim();
  const className = String(data.get("className") ?? "").trim();
  const gender = String(data.get("gender") ?? "Female") as Gender;
  const subjects = ["math", "science", "english", "computer"] as const;

  let valid = true;
  if (!name) {
    setError(form, "name", "Student name is required.");
    valid = false;
  }
  if (!className) {
    setError(form, "className", "Class is required.");
    valid = false;
  }

  const marks: Record<(typeof subjects)[number], number> = { math: 0, science: 0, english: 0, computer: 0 };
  for (const subject of subjects) {
    const raw = data.get(subject);
    const value = Number(raw);
    if (raw === null || raw === "" || Number.isNaN(value)) {
      setError(form, subject, "Required.");
      valid = false;
      continue;
    }
    if (value < 0 || value > MAX_MARKS_PER_SUBJECT) {
      setError(form, subject, "Must be 0-100.");
      valid = false;
      continue;
    }
    marks[subject] = value;
  }

  if (!valid) return null;
  return { name, gender, className, ...marks };
}

async function handleSubmit(event: SubmitEvent): Promise<void> {
  event.preventDefault();
  const form = event.currentTarget as HTMLFormElement;
  const input = validate(form);
  if (!input) {
    showToast("Please fix the highlighted fields.", "error");
    return;
  }
  if (!submitHandler) return;

  const submitBtn = qs<HTMLButtonElement>("#student-form-submit", modalRoot());
  submitBtn.disabled = true;
  submitBtn.classList.add("btn--loading");
  const success = await submitHandler(input);
  submitBtn.disabled = false;
  submitBtn.classList.remove("btn--loading");

  if (success) {
    showToast(editingId ? "Student updated successfully." : "Student added successfully.", "success");
    closeStudentModal();
  } else {
    showToast("Something went wrong saving this student. Please try again.", "error");
  }
}
