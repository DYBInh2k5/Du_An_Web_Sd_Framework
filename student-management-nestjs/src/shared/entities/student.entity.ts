import {
  StudentId,
  PersonalInfo,
  AcademicInfo,
  ContactInfo,
  EntityMetadata,
} from '../value-objects';
import { InvalidGPAError } from '../exceptions';

export class Student {
  constructor(
    public readonly id: StudentId,
    public readonly personalInfo: PersonalInfo,
    public readonly academicInfo: AcademicInfo,
    public readonly contactInfo: ContactInfo,
    public readonly metadata: EntityMetadata,
    public readonly notes: string[] = [],
  ) {}

  static create(
    id: string,
    personalInfo: PersonalInfo,
    academicInfo: AcademicInfo,
    contactInfo: ContactInfo,
  ): Student {
    return new Student(
      new StudentId(id),
      personalInfo,
      academicInfo,
      contactInfo,
      EntityMetadata.create(),
    );
  }

  updateGPA(newGPA: number): Student {
    if (newGPA < 0 || newGPA > 4) {
      throw new InvalidGPAError(newGPA);
    }

    return new Student(
      this.id,
      this.personalInfo,
      this.academicInfo.updateGPA(newGPA),
      this.contactInfo,
      this.metadata.touch(),
      this.notes,
    );
  }

  updatePersonalInfo(newPersonalInfo: PersonalInfo): Student {
    return new Student(
      this.id,
      newPersonalInfo,
      this.academicInfo,
      this.contactInfo,
      this.metadata.touch(),
      this.notes,
    );
  }

  updateContactInfo(newContactInfo: ContactInfo): Student {
    return new Student(
      this.id,
      this.personalInfo,
      this.academicInfo,
      newContactInfo,
      this.metadata.touch(),
      this.notes,
    );
  }

  promoteToNextYear(): Student {
    return new Student(
      this.id,
      this.personalInfo,
      this.academicInfo.promoteToNextYear(),
      this.contactInfo,
      this.metadata.touch(),
      this.notes,
    );
  }

  addNote(note: string): Student {
    if (!note || note.trim().length === 0) {
      throw new Error('Note cannot be empty');
    }

    const newNotes = [...this.notes, note.trim()];
    return new Student(
      this.id,
      this.personalInfo,
      this.academicInfo,
      this.contactInfo,
      this.metadata.touch(),
      newNotes,
    );
  }

  removeNote(noteIndex: number): Student {
    if (noteIndex < 0 || noteIndex >= this.notes.length) {
      throw new Error('Invalid note index');
    }

    const newNotes = this.notes.filter((_, index) => index !== noteIndex);
    return new Student(
      this.id,
      this.personalInfo,
      this.academicInfo,
      this.contactInfo,
      this.metadata.touch(),
      newNotes,
    );
  }

  deactivate(): Student {
    return new Student(
      this.id,
      this.personalInfo,
      this.academicInfo,
      this.contactInfo,
      this.metadata.deactivate(),
      this.notes,
    );
  }

  activate(): Student {
    return new Student(
      this.id,
      this.personalInfo,
      this.academicInfo,
      this.contactInfo,
      this.metadata.activate(),
      this.notes,
    );
  }

  isActive(): boolean {
    return this.metadata.isActive;
  }

  getAge(): number {
    return this.personalInfo.getAge();
  }

  getGradeLevel(): string {
    return this.academicInfo.getGradeLevel();
  }

  getGPAGrade(): string {
    return this.academicInfo.getGPAGrade();
  }

  isEligibleForGraduation(): boolean {
    return this.academicInfo.year >= 4 && this.academicInfo.gpa >= 2.0;
  }

  isOnProbation(): boolean {
    return this.academicInfo.gpa < 2.0;
  }

  isHonorStudent(): boolean {
    return this.academicInfo.gpa >= 3.5;
  }

  equals(other: Student): boolean {
    return (
      this.id.equals(other.id) &&
      this.personalInfo.equals(other.personalInfo) &&
      this.academicInfo.equals(other.academicInfo) &&
      this.contactInfo.equals(other.contactInfo) &&
      this.metadata.equals(other.metadata) &&
      JSON.stringify(this.notes) === JSON.stringify(other.notes)
    );
  }

  toString(): string {
    return `Student(${this.id.value}, ${this.personalInfo.name}, ${this.academicInfo.major}, Year ${this.academicInfo.year}, GPA: ${this.academicInfo.gpa})`;
  }
}