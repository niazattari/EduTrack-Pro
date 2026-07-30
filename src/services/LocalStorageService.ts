import type { ApiResult, Student, StudentInput } from "../types/student.js";
import type { IStudentService } from "./IStudentService.js";
import { deriveComputedFields } from "../utils/calculations.js";

const STORAGE_KEY = "edutrack:students";
const SIMULATED_LATENCY_MS = 220;

const SEED_STUDENTS: StudentInput[] = [
  { name: "Ayesha Khan", gender: "Female", className: "10-A", math: 96, science: 94, english: 91, computer: 98 },
  { name: "Bilal Ahmed", gender: "Male", className: "10-A", math: 88, science: 85, english: 79, computer: 90 },
  { name: "Fatima Raza", gender: "Female", className: "10-B", math: 76, science: 82, english: 88, computer: 74 },
  { name: "Hamza Tariq", gender: "Male", className: "10-A", math: 65, science: 58, english: 62, computer: 70 },
  { name: "Sana Malik", gender: "Female", className: "10-C", math: 92, science: 89, english: 95, computer: 93 },
  { name: "Usman Javed", gender: "Male", className: "10-B", math: 45, science: 52, english: 48, computer: 55 },
  { name: "Zara Sheikh", gender: "Female", className: "10-C", math: 81, science: 77, english: 80, computer: 84 },
  { name: "Omar Farooq", gender: "Male", className: "10-A", math: 58, science: 63, english: 60, computer: 66 },
  { name: "Mahnoor Iqbal", gender: "Female", className: "10-B", math: 99, science: 97, english: 93, computer: 96 },
  { name: "Ali Hassan", gender: "Male", className: "10-C", math: 71, science: 68, english: 73, computer: 69 },
  { name: "Areeba Nadeem", gender: "Female", className: "10-A", math: 39, science: 44, english: 41, computer: 47 },
  { name: "Danish Aziz", gender: "Male", className: "10-B", math: 84, science: 80, english: 78, computer: 82 },
];

function uid(): string {
  return `STU-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 1000)}`;
}

function toStudent(id: string, input: StudentInput, lastUpdated = new Date().toISOString()): Student {
  return { id, ...input, ...deriveComputedFields(input), lastUpdated };
}

function delay<T>(value: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), SIMULATED_LATENCY_MS));
}

/**
 * Demo backend that persists to the browser's localStorage. Implements the exact same
 * contract as GoogleSheetsService, so swapping data sources is a one-line config change.
 */
export class LocalStorageService implements IStudentService {
  constructor() {
    this.ensureSeeded();
  }

  private ensureSeeded(): void {
    const existing = window.localStorage.getItem(STORAGE_KEY);
    if (existing) return;
    const seeded = SEED_STUDENTS.map((input) => toStudent(uid(), input));
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
  }

  private readAll(): Student[] {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Student[]) : [];
  }

  private writeAll(students: Student[]): void {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  }

  async getAll(): Promise<ApiResult<Student[]>> {
    try {
      return await delay({ ok: true, data: this.readAll() });
    } catch (err) {
      return { ok: false, error: toMessage(err) };
    }
  }

  async getById(id: string): Promise<ApiResult<Student>> {
    const student = this.readAll().find((s) => s.id === id);
    if (!student) return delay({ ok: false, error: `Student ${id} not found.` });
    return delay({ ok: true, data: student });
  }

  async add(input: StudentInput): Promise<ApiResult<Student>> {
    try {
      const students = this.readAll();
      const student = toStudent(uid(), input);
      students.push(student);
      this.writeAll(students);
      return await delay({ ok: true, data: student });
    } catch (err) {
      return { ok: false, error: toMessage(err) };
    }
  }

  async update(id: string, input: StudentInput): Promise<ApiResult<Student>> {
    try {
      const students = this.readAll();
      const index = students.findIndex((s) => s.id === id);
      if (index === -1) return await delay({ ok: false, error: `Student ${id} not found.` });
      const updated = toStudent(id, input);
      students[index] = updated;
      this.writeAll(students);
      return await delay({ ok: true, data: updated });
    } catch (err) {
      return { ok: false, error: toMessage(err) };
    }
  }

  async remove(id: string): Promise<ApiResult<void>> {
    try {
      const students = this.readAll().filter((s) => s.id !== id);
      this.writeAll(students);
      return await delay({ ok: true });
    } catch (err) {
      return { ok: false, error: toMessage(err) };
    }
  }

  async search(query: string): Promise<ApiResult<Student[]>> {
    const q = query.trim().toLowerCase();
    const results = this.readAll().filter(
      (s) => s.name.toLowerCase().includes(q) || s.className.toLowerCase().includes(q) || s.id.toLowerCase().includes(q)
    );
    return delay({ ok: true, data: results });
  }
}

function toMessage(err: unknown): string {
  return err instanceof Error ? err.message : "Unknown error";
}
