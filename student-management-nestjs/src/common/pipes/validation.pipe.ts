import {
  PipeTransform,
  Injectable,
  ArgumentMetadata,
  BadRequestException,
} from '@nestjs/common';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';

@Injectable()
export class ValidationPipe implements PipeTransform<any> {
  async transform(value: any, { metatype }: ArgumentMetadata) {
    if (!metatype || !this.toValidate(metatype)) {
      return value;
    }

    // Transform plain object to class instance with transformations
    const object = plainToInstance(metatype, value, {
      enableImplicitConversion: true,
      excludeExtraneousValues: false,
    });

    // Apply custom transformations
    this.applyCustomTransformations(object);

    // Validate the transformed object
    const errors = await validate(object, {
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    });

    if (errors.length > 0) {
      const errorMessages = this.formatValidationErrors(errors);
      throw new BadRequestException({
        message: 'Validation failed',
        errors: errorMessages,
        statusCode: 400,
      });
    }

    return object;
  }

  private toValidate(metatype: Function): boolean {
    const types: Function[] = [String, Boolean, Number, Array, Object];
    return !types.includes(metatype);
  }

  private applyCustomTransformations(object: any): void {
    if (!object || typeof object !== 'object') return;

    Object.keys(object).forEach(key => {
      // Trim string properties
      if (typeof object[key] === 'string') {
        object[key] = object[key].trim();
      }
      
      // Normalize phone numbers
      if (key === 'phone' && typeof object[key] === 'string') {
        object[key] = object[key].replace(/\s|-/g, '');
      }
      
      // Normalize email to lowercase
      if (key === 'email' && typeof object[key] === 'string') {
        object[key] = object[key].toLowerCase();
      }

      // Normalize student ID to uppercase
      if (key === 'studentId' && typeof object[key] === 'string') {
        object[key] = object[key].toUpperCase();
      }

      // Recursively apply to nested objects
      if (object[key] && typeof object[key] === 'object' && !Array.isArray(object[key])) {
        this.applyCustomTransformations(object[key]);
      }
    });
  }

  private formatValidationErrors(errors: any[]): any[] {
    return errors.map(error => ({
      field: error.property,
      value: error.value,
      constraints: error.constraints,
      children: error.children?.length > 0 ? this.formatValidationErrors(error.children) : undefined,
    }));
  }
}
