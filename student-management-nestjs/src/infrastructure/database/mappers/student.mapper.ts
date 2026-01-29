import { Student } from '../../../shared/entities';
import {
  StudentId,
  PersonalInfo,
  AcademicInfo,
  ContactInfo,
  EntityMetadata,
} from '../../../shared/value-objects';
import { StudentDocument } from '../schemas';

export class StudentMapper {
  static toDomain(document: StudentDocument): Student {
    const personalInfo = new PersonalInfo(
      document.name,
      document.dateOfBirth,
      document.gender,
      document.avatar,
    );

    const academicInfo = new AcademicInfo(
      document.major,
      document.year,
      document.gpa,
      document.enrollmentDate,
    );

    const contactInfo = new ContactInfo(
      document.email,
      document.phone,
      document.address,
    );

    const metadata = new EntityMetadata(
      document.createdAt,
      document.updatedAt,
      document.version,
      document.isActive,
    );

    return new Student(
      new StudentId(document.studentId),
      personalInfo,
      academicInfo,
      contactInfo,
      metadata,
      document.notes || [],
    );
  }

  static toPersistence(student: Student): Partial<StudentDocument> {
    return {
      studentId: student.id.value,
      name: student.personalInfo.name,
      email: student.contactInfo.email,
      phone: student.contactInfo.phone,
      major: student.academicInfo.major,
      year: student.academicInfo.year,
      gpa: student.academicInfo.gpa,
      gender: student.personalInfo.gender,
      dateOfBirth: student.personalInfo.dateOfBirth,
      address: student.contactInfo.address,
      avatar: student.personalInfo.avatar,
      enrollmentDate: student.academicInfo.enrollmentDate,
      isActive: student.metadata.isActive,
      notes: student.notes,
      version: student.metadata.version,
      createdAt: student.metadata.createdAt,
      updatedAt: student.metadata.updatedAt,
    };
  }
}