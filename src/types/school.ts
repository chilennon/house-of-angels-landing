export type UserRole = "admin" | "teacher" | "parent";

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
  age?: string;          // Added: student's age
  gender?: string;       // Added: student's sex/gender (e.g., "Male", "Female")
  assessment?: any;      // Added: JSON object holding assessment details
  createdAt?: string;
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
  currentClassId?: string | null;
  age?: string;         // Added
  gender?: string;      // Added
}

export interface StudentQueryParams {
  search?: string;
  classId?: string;
  page?: number;
  limit?: number;
}