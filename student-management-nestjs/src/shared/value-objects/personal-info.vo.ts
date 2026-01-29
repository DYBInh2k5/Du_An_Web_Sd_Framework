import { ValidationException } from '../exceptions';
import { Gender } from '../enums';

export class PersonalInfo {
  constructor(
    public readonly name: string,
    public readonly dateOfBirth: Date,
    public readonly gender: Gender,
    public readonly avatar?: string,
  ) {
    this.validate();
  }

  private validate(): void {
    if (!this.name || this.name.trim().length < 2) {
      throw new ValidationException(
        'Name must be at least 2 characters',
        'name',
        this.name,
      );
    }

    if (this.name.length > 100) {
      throw new ValidationException(
        'Name must not exceed 100 characters',
        'name',
        this.name,
      );
    }

    if (!this.dateOfBirth) {
      throw new ValidationException(
        'Date of birth is required',
        'dateOfBirth',
        this.dateOfBirth,
      );
    }

    const today = new Date();
    const age = today.getFullYear() - this.dateOfBirth.getFullYear();
    if (age < 16 || age > 100) {
      throw new ValidationException(
        'Age must be between 16 and 100 years',
        'dateOfBirth',
        this.dateOfBirth,
      );
    }

    if (!Object.values(Gender).includes(this.gender)) {
      throw new ValidationException(
        'Invalid gender value',
        'gender',
        this.gender,
      );
    }
  }

  getAge(): number {
    const today = new Date();
    const birthDate = new Date(this.dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }

    return age;
  }

  equals(other: PersonalInfo): boolean {
    return (
      this.name === other.name &&
      this.dateOfBirth.getTime() === other.dateOfBirth.getTime() &&
      this.gender === other.gender &&
      this.avatar === other.avatar
    );
  }
}