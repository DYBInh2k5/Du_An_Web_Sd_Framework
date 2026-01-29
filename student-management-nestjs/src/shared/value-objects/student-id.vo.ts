import { ValidationException } from '../exceptions';

export class StudentId {
  private readonly _value: string;

  constructor(value: string) {
    this.validate(value);
    this._value = value;
  }

  get value(): string {
    return this._value;
  }

  private validate(value: string): void {
    if (!value || value.trim().length === 0) {
      throw new ValidationException('Student ID cannot be empty', 'id', value);
    }

    if (value.length < 3 || value.length > 50) {
      throw new ValidationException(
        'Student ID must be between 3 and 50 characters',
        'id',
        value,
      );
    }
  }

  equals(other: StudentId): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}