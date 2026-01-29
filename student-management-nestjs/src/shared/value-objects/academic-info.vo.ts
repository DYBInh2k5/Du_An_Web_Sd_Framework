import { ValidationException, InvalidGPAError } from '../exceptions';
import { Major } from '../enums';

export class AcademicInfo {
  constructor(
    public readonly major: Major,
    public readonly year: number,
    public readonly gpa: number,
    public readonly enrollmentDate: Date,
  ) {
    this.validate();
  }

  private validate(): void {
    if (!Object.values(Major).includes(this.major)) {
      throw new ValidationException('Invalid major value', 'major', this.major);
    }

    if (this.year < 1 || this.year > 6) {
      throw new ValidationException(
        'Year must be between 1 and 6',
        'year',
        this.year,
      );
    }

    if (this.gpa < 0 || this.gpa > 4) {
      throw new InvalidGPAError(this.gpa);
    }

    if (!this.enrollmentDate) {
      throw new ValidationException(
        'Enrollment date is required',
        'enrollmentDate',
        this.enrollmentDate,
      );
    }

    const today = new Date();
    if (this.enrollmentDate > today) {
      throw new ValidationException(
        'Enrollment date cannot be in the future',
        'enrollmentDate',
        this.enrollmentDate,
      );
    }
  }

  updateGPA(newGPA: number): AcademicInfo {
    return new AcademicInfo(this.major, this.year, newGPA, this.enrollmentDate);
  }

  promoteToNextYear(): AcademicInfo {
    if (this.year >= 6) {
      throw new ValidationException(
        'Cannot promote beyond year 6',
        'year',
        this.year,
      );
    }

    return new AcademicInfo(
      this.major,
      this.year + 1,
      this.gpa,
      this.enrollmentDate,
    );
  }

  getGradeLevel(): string {
    const levels = {
      1: 'Freshman',
      2: 'Sophomore',
      3: 'Junior',
      4: 'Senior',
      5: 'Graduate',
      6: 'Postgraduate',
    };
    return levels[this.year as keyof typeof levels] || 'Unknown';
  }

  getGPAGrade(): string {
    if (this.gpa >= 3.7) return 'A';
    if (this.gpa >= 3.3) return 'B+';
    if (this.gpa >= 3.0) return 'B';
    if (this.gpa >= 2.7) return 'C+';
    if (this.gpa >= 2.0) return 'C';
    if (this.gpa >= 1.0) return 'D';
    return 'F';
  }

  equals(other: AcademicInfo): boolean {
    return (
      this.major === other.major &&
      this.year === other.year &&
      this.gpa === other.gpa &&
      this.enrollmentDate.getTime() === other.enrollmentDate.getTime()
    );
  }
}