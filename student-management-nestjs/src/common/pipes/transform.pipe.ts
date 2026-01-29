import { PipeTransform, Injectable, ArgumentMetadata } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';

@Injectable()
export class TransformPipe implements PipeTransform<any> {
  async transform(value: any, { metatype }: ArgumentMetadata) {
    if (!metatype || !this.toTransform(metatype)) {
      return value;
    }

    // Transform plain object to class instance
    const object = plainToInstance(metatype, value);
    
    // Apply custom transformations
    if (object && typeof object === 'object') {
      this.applyCustomTransformations(object);
    }

    return object;
  }

  private toTransform(metatype: Function): boolean {
    const types: Function[] = [String, Boolean, Number, Array, Object];
    return !types.includes(metatype);
  }

  private applyCustomTransformations(object: any): void {
    // Trim string properties
    Object.keys(object).forEach(key => {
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
    });
  }
}