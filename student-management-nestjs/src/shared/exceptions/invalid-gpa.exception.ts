import { ValidationException } from './validation.exception';

export class InvalidGPAError extends ValidationException {
  constructor(gpa: number) {
    super(`GPA must be between 0 and 4, received: ${gpa}`, 'gpa', gpa);
  }
}