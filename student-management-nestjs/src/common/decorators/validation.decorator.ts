import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';

@ValidatorConstraint({ async: false })
export class IsVietnamesePhoneConstraint implements ValidatorConstraintInterface {
  validate(phone: any, _args: ValidationArguments) {
    if (typeof phone !== 'string') return false;
    const phoneRegex = /^(\+84|84|0)[3|5|7|8|9][0-9]{8}$/;
    return phoneRegex.test(phone.replace(/\s|-/g, ''));
  }

  defaultMessage(_args: ValidationArguments) {
    return 'Phone number must be in Vietnamese format (e.g., 0987654321, +84987654321)';
  }
}

export function IsVietnamesePhone(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsVietnamesePhoneConstraint,
    });
  };
}

@ValidatorConstraint({ async: false })
export class IsValidGPAConstraint implements ValidatorConstraintInterface {
  validate(gpa: any, _args: ValidationArguments) {
    if (typeof gpa !== 'number') return false;
    return gpa >= 0 && gpa <= 4;
  }

  defaultMessage(_args: ValidationArguments) {
    return 'GPA must be between 0 and 4';
  }
}

export function IsValidGPA(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsValidGPAConstraint,
    });
  };
}

@ValidatorConstraint({ async: false })
export class IsValidAcademicYearConstraint implements ValidatorConstraintInterface {
  validate(year: any, _args: ValidationArguments) {
    if (typeof year !== 'number') return false;
    return year >= 1 && year <= 6;
  }

  defaultMessage(_args: ValidationArguments) {
    return 'Academic year must be between 1 and 6';
  }
}

export function IsValidAcademicYear(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsValidAcademicYearConstraint,
    });
  };
}

@ValidatorConstraint({ async: false })
export class IsValidAgeConstraint implements ValidatorConstraintInterface {
  validate(dateOfBirth: any, _args: ValidationArguments) {
    if (!dateOfBirth) return true; // Optional field
    
    const birthDate = new Date(dateOfBirth);
    if (isNaN(birthDate.getTime())) return false;
    
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    let actualAge = age;
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      actualAge--;
    }
    
    return actualAge >= 16 && actualAge <= 100;
  }

  defaultMessage(_args: ValidationArguments) {
    return 'Age must be between 16 and 100 years';
  }
}

export function IsValidAge(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsValidAgeConstraint,
    });
  };
}