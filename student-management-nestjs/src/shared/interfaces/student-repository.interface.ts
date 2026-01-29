import { Student } from '../entities';
import { PaginatedResult } from '../types';

export interface StudentFilters {
  name?: string;
  email?: string;
  major?: string;
  year?: number;
  minGPA?: number;
  maxGPA?: number;
  isActive?: boolean;
  search?: string;
}

export interface IStudentRepository {
  findAll(filters?: StudentFilters): Promise<PaginatedResult<Student>>;
  findById(id: string): Promise<Student | null>;
  findByEmail(email: string): Promise<Student | null>;
  create(student: Student): Promise<Student>;
  update(id: string, student: Student): Promise<Student | null>;
  delete(id: string): Promise<boolean>;
  count(filters?: StudentFilters): Promise<number>;
  findByMajor(major: string): Promise<Student[]>;
  findByYear(year: number): Promise<Student[]>;
  findHonorStudents(): Promise<Student[]>;
  findStudentsOnProbation(): Promise<Student[]>;
}