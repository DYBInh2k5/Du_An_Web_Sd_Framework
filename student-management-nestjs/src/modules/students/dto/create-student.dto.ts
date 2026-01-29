import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsEmail,
  IsEnum,
  IsNumber,
  IsDateString,
  IsOptional,
  MinLength,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { Gender, Major } from '../../../shared/enums';
import {
  IsVietnamesePhone,
  IsValidGPA,
  IsValidAcademicYear,
  IsValidAge,
} from '../../../common/decorators';

export class AddressDto {
  @ApiProperty({ description: 'Street address', example: '123 Main St' })
  @IsString()
  @MinLength(5)
  @MaxLength(200)
  street!: string;

  @ApiProperty({ description: 'City', example: 'Ho Chi Minh City' })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  city!: string;

  @ApiProperty({ description: 'State/Province', example: 'Ho Chi Minh' })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  state!: string;

  @ApiProperty({ description: 'Zip/Postal code', example: '70000' })
  @IsString()
  @MinLength(3)
  @MaxLength(20)
  zipCode!: string;

  @ApiProperty({ description: 'Country', example: 'Vietnam' })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  country!: string;
}

export class CreateStudentDto {
  @ApiProperty({ description: 'Student ID', example: 'STU001' })
  @IsString()
  @MinLength(3)
  @MaxLength(50)
  studentId!: string;

  @ApiProperty({ description: 'Full name', example: 'John Doe' })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name!: string;

  @ApiProperty({ description: 'Email address', example: 'john.doe@example.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({
    description: 'Phone number (Vietnamese format)',
    example: '0987654321',
  })
  @IsString()
  @IsVietnamesePhone()
  phone!: string;

  @ApiProperty({
    description: 'Major/Field of study',
    enum: Major,
    example: Major.COMPUTER_SCIENCE,
  })
  @IsEnum(Major)
  major!: Major;

  @ApiProperty({ description: 'Academic year (1-6)', example: 2, minimum: 1, maximum: 6 })
  @IsNumber()
  @IsValidAcademicYear()
  year!: number;

  @ApiProperty({ description: 'GPA (0-4)', example: 3.5, minimum: 0, maximum: 4 })
  @IsNumber()
  @IsValidGPA()
  gpa!: number;

  @ApiProperty({
    description: 'Gender',
    enum: Gender,
    example: Gender.MALE,
    required: false,
  })
  @IsOptional()
  @IsEnum(Gender)
  gender?: Gender;

  @ApiProperty({
    description: 'Date of birth',
    example: '1995-05-15',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  @IsValidAge()
  dateOfBirth?: string;

  @ApiProperty({
    description: 'Address information',
    type: AddressDto,
    required: false,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => AddressDto)
  address?: AddressDto;

  @ApiProperty({
    description: 'Avatar URL or emoji',
    example: '👤',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  avatar?: string;

  @ApiProperty({
    description: 'Enrollment date',
    example: '2020-09-01',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  enrollmentDate?: string;
}