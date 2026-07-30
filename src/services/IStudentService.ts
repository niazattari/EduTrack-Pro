import type { ApiResult, Student, StudentInput } from "../types/student.js";

/**
 * Abstraction over the data backend. Both LocalStorageService (demo/mock) and
 * GoogleSheetsService (production) implement this so the rest of the app never
 * cares which one is active.
 */
export interface IStudentService {
  getAll(): Promise<ApiResult<Student[]>>;
  getById(id: string): Promise<ApiResult<Student>>;
  add(input: StudentInput): Promise<ApiResult<Student>>;
  update(id: string, input: StudentInput): Promise<ApiResult<Student>>;
  remove(id: string): Promise<ApiResult<void>>;
  search(query: string): Promise<ApiResult<Student[]>>;
}
