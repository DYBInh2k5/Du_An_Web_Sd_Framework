import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { Student } from '../../shared/entities';
import {
  PersonalInfo,
  AcademicInfo,
  ContactInfo,
} from '../../shared/value-objects';
import { IStudentRepository } from '../../shared/interfaces';
import { PaginatedResult } from '../../shared/types';
import { Gender } from '../../shared/enums';
import {
  CreateStudentDto,
  UpdateStudentDto,
  StudentResponseDto,
  StudentQueryDto,
} from './dto';

@Injectable()
export class StudentsService {
  constructor(
    @Inject('IStudentRepository')
    private readonly studentRepository: IStudentRepository,
  ) {}

  async findAll(query: StudentQueryDto): Promise<PaginatedResult<StudentResponseDto>> {
    const filters = {
      name: query.name,
      email: query.email,
      major: query.major,
      year: query.year,
      minGPA: query.minGPA,
      maxGPA: query.maxGPA,
      isActive: query.isActive,
      search: query.search,
    };

    const result = await this.studentRepository.findAll(filters);

    return {
      data: result.data.map(this.toResponseDto),
      total: result.total,
      page: query.page || 1,
      limit: query.limit || 10,
      totalPages: result.totalPages,
    };
  }

  async findOne(id: string): Promise<StudentResponseDto> {
    const student = await this.studentRepository.findById(id);
    if (!student) {
      throw new NotFoundException(`Student with ID ${id} not found`);
    }
    return this.toResponseDto(student);
  }

  async create(createStudentDto: CreateStudentDto): Promise<StudentResponseDto> {
    // Check if student with same ID or email already exists
    const existingById = await this.studentRepository.findById(createStudentDto.studentId);
    if (existingById) {
      throw new Error(`Student with ID ${createStudentDto.studentId} already exists`);
    }

    const existingByEmail = await this.studentRepository.findByEmail(createStudentDto.email);
    if (existingByEmail) {
      throw new Error(`Student with email ${createStudentDto.email} already exists`);
    }

    // Create value objects
    const personalInfo = new PersonalInfo(
      createStudentDto.name,
      createStudentDto.dateOfBirth ? new Date(createStudentDto.dateOfBirth) : new Date(),
      createStudentDto.gender || Gender.OTHER,
      createStudentDto.avatar,
    );

    const academicInfo = new AcademicInfo(
      createStudentDto.major,
      createStudentDto.year,
      createStudentDto.gpa,
      createStudentDto.enrollmentDate ? new Date(createStudentDto.enrollmentDate) : new Date(),
    );

    const contactInfo = new ContactInfo(
      createStudentDto.email,
      createStudentDto.phone,
      createStudentDto.address,
    );

    // Create domain entity
    const student = Student.create(
      createStudentDto.studentId,
      personalInfo,
      academicInfo,
      contactInfo,
    );

    // Save to repository
    const savedStudent = await this.studentRepository.create(student);
    return this.toResponseDto(savedStudent);
  }

  async update(id: string, updateStudentDto: UpdateStudentDto): Promise<StudentResponseDto> {
    const existingStudent = await this.studentRepository.findById(id);
    if (!existingStudent) {
      throw new NotFoundException(`Student with ID ${id} not found`);
    }

    let updatedStudent = existingStudent;

    // Update personal info if provided
    if (updateStudentDto.name || updateStudentDto.dateOfBirth || updateStudentDto.gender || updateStudentDto.avatar) {
      const personalInfo = new PersonalInfo(
        updateStudentDto.name || existingStudent.personalInfo.name,
        updateStudentDto.dateOfBirth ? new Date(updateStudentDto.dateOfBirth) : existingStudent.personalInfo.dateOfBirth,
        updateStudentDto.gender || existingStudent.personalInfo.gender,
        updateStudentDto.avatar || existingStudent.personalInfo.avatar,
      );
      updatedStudent = updatedStudent.updatePersonalInfo(personalInfo);
    }

    // Update academic info if provided
    if (updateStudentDto.major || updateStudentDto.year || updateStudentDto.gpa || updateStudentDto.enrollmentDate) {
      const academicInfo = new AcademicInfo(
        updateStudentDto.major || existingStudent.academicInfo.major,
        updateStudentDto.year || existingStudent.academicInfo.year,
        updateStudentDto.gpa !== undefined ? updateStudentDto.gpa : existingStudent.academicInfo.gpa,
        updateStudentDto.enrollmentDate ? new Date(updateStudentDto.enrollmentDate) : existingStudent.academicInfo.enrollmentDate,
      );
      updatedStudent = new Student(
        updatedStudent.id,
        updatedStudent.personalInfo,
        academicInfo,
        updatedStudent.contactInfo,
        updatedStudent.metadata.touch(),
        updatedStudent.notes,
      );
    }

    // Update contact info if provided
    if (updateStudentDto.email || updateStudentDto.phone || updateStudentDto.address) {
      const contactInfo = new ContactInfo(
        updateStudentDto.email || existingStudent.contactInfo.email,
        updateStudentDto.phone || existingStudent.contactInfo.phone,
        updateStudentDto.address || existingStudent.contactInfo.address,
      );
      updatedStudent = updatedStudent.updateContactInfo(contactInfo);
    }

    // Add note if provided
    if (updateStudentDto.notes) {
      updatedStudent = updatedStudent.addNote(updateStudentDto.notes);
    }

    const savedStudent = await this.studentRepository.update(id, updatedStudent);
    if (!savedStudent) {
      throw new NotFoundException(`Student with ID ${id} not found`);
    }

    return this.toResponseDto(savedStudent);
  }

  async remove(id: string): Promise<void> {
    const student = await this.studentRepository.findById(id);
    if (!student) {
      throw new NotFoundException(`Student with ID ${id} not found`);
    }

    const deleted = await this.studentRepository.delete(id);
    if (!deleted) {
      throw new Error(`Failed to delete student with ID ${id}`);
    }
  }

  async updateGPA(id: string, newGPA: number): Promise<StudentResponseDto> {
    const student = await this.studentRepository.findById(id);
    if (!student) {
      throw new NotFoundException(`Student with ID ${id} not found`);
    }

    const updatedStudent = student.updateGPA(newGPA);
    const savedStudent = await this.studentRepository.update(id, updatedStudent);
    
    if (!savedStudent) {
      throw new NotFoundException(`Student with ID ${id} not found`);
    }

    return this.toResponseDto(savedStudent);
  }

  async promoteStudent(id: string): Promise<StudentResponseDto> {
    const student = await this.studentRepository.findById(id);
    if (!student) {
      throw new NotFoundException(`Student with ID ${id} not found`);
    }

    const promotedStudent = student.promoteToNextYear();
    const savedStudent = await this.studentRepository.update(id, promotedStudent);
    
    if (!savedStudent) {
      throw new NotFoundException(`Student with ID ${id} not found`);
    }

    return this.toResponseDto(savedStudent);
  }

  async getHonorStudents(): Promise<StudentResponseDto[]> {
    const students = await this.studentRepository.findHonorStudents();
    return students.map(this.toResponseDto);
  }

  async getStudentsOnProbation(): Promise<StudentResponseDto[]> {
    const students = await this.studentRepository.findStudentsOnProbation();
    return students.map(this.toResponseDto);
  }

  async getStatistics(): Promise<any> {
    const totalStudents = await this.studentRepository.count();
    const activeStudents = await this.studentRepository.count({ isActive: true });
    const honorStudents = await this.studentRepository.findHonorStudents();
    const probationStudents = await this.studentRepository.findStudentsOnProbation();

    return {
      total: totalStudents,
      active: activeStudents,
      inactive: totalStudents - activeStudents,
      honorStudents: honorStudents.length,
      probationStudents: probationStudents.length,
    };
  }

  private toResponseDto(student: Student): StudentResponseDto {
    return {
      id: student.id.value,
      name: student.personalInfo.name,
      email: student.contactInfo.email,
      phone: student.contactInfo.phone,
      major: student.academicInfo.major,
      year: student.academicInfo.year,
      gpa: student.academicInfo.gpa,
      gender: student.personalInfo.gender,
      dateOfBirth: student.personalInfo.dateOfBirth.toISOString().split('T')[0],
      address: student.contactInfo.address,
      avatar: student.personalInfo.avatar || '👤',
      enrollmentDate: student.academicInfo.enrollmentDate.toISOString().split('T')[0],
      age: student.getAge(),
      gradeLevel: student.getGradeLevel(),
      gpaGrade: student.getGPAGrade(),
      isHonorStudent: student.isHonorStudent(),
      isOnProbation: student.isOnProbation(),
      isEligibleForGraduation: student.isEligibleForGraduation(),
      isActive: student.isActive(),
      notes: student.notes,
      createdAt: student.metadata.createdAt.toISOString(),
      updatedAt: student.metadata.updatedAt.toISOString(),
      version: student.metadata.version,
    };
  }
}
