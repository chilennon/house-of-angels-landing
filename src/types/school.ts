export type UserRole = "admin" | "teacher";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  passwordHash?: string;
  assignedClassIds?: string[];
}

export interface ClassRoom {
  id: string;
  name: string;
  session: string;
  term: string;
  assignedTeacherId: string | null;
  studentIds: string[];
}

export interface Student {
  id: string;
  name: string;
  regNo: string;
  currentClassId: string | null;
  createdAt?: string; // Helpful for sorting large lists (e.g., newest first)
}

// Data Transfer Objects (DTOs) for form submissions

export interface CreateClassInput {
  name: string;
  session: string;
  term: string;
  assignedTeacherId?: string | null;
}

export interface RegisterStudentInput {
  name: string;
  regNo: string;
  currentClassId?: string | null; // Optional: Assign to class during registration
}

export interface StudentQueryParams {
  search?: string;       // Filter by name or regNo
  classId?: string;      // Optional filter by class
  page?: number;         // Pagination for long lists
  limit?: number;        // Items per page
}
