import { ApiProperty } from '@nestjs/swagger';
import { Gender, Major } from '../../../shared/enums';
import { AddressDto } from './create-student.dto';

export class StudentResponseDto {
  @ApiProperty({ description: 'Student ID', example: 'STU001' })
  id!: string;

  @ApiProperty({ description: 'Full name', example: 'John Doe' })
  name!: string;

  @ApiProperty({ description: 'Email address', example: 'john.doe@example.com' })
  email!: string;

  @ApiProperty({ description: 'Phone number', example: '0987654321' })
  phone!: string;

  @ApiProperty({
    description: 'Major/Field of study',
    enum: Major,
    example: Major.COMPUTER_SCIENCE,
  })
  major!: Major;

  @ApiProperty({ description: 'Academic year', example: 2 })
  year!: number;

  @ApiProperty({ description: 'GPA', example: 3.5 })
  gpa!: number;

  @ApiProperty({ description: 'Gender', enum: Gender, example: Gender.MALE })
  gender!: Gender;

  @ApiProperty({ description: 'Date of birth', example: '1995-05-15' })
  dateOfBirth!: string;

  @ApiProperty({ description: 'Address information', type: AddressDto })
  address?: AddressDto;

  @ApiProperty({ description: 'Avatar', example: '👤' })
  avatar!: string;

  @ApiProperty({ description: 'Enrollment date', example: '2020-09-01' })
  enrollmentDate!: string;

  @ApiProperty({ description: 'Age in years', example: 28 })
  age!: number;

  @ApiProperty({ description: 'Grade level', example: 'Sophomore' })
  gradeLevel!: string;

  @ApiProperty({ description: 'GPA grade', example: 'B+' })
  gpaGrade!: string;

  @ApiProperty({ description: 'Is honor student', example: true })
  isHonorStudent!: boolean;

  @ApiProperty({ description: 'Is on probation', example: false })
  isOnProbation!: boolean;

  @ApiProperty({ description: 'Is eligible for graduation', example: false })
  isEligibleForGraduation!: boolean;

  @ApiProperty({ description: 'Is active', example: true })
  isActive!: boolean;

  @ApiProperty({ description: 'Notes', type: [String], example: ['Good student'] })
  notes!: string[];

  @ApiProperty({ description: 'Created at', example: '2023-01-01T00:00:00.000Z' })
  createdAt!: string;

  @ApiProperty({ description: 'Updated at', example: '2023-01-01T00:00:00.000Z' })
  updatedAt!: string;

  @ApiProperty({ description: 'Version', example: 1 })
  version!: number;
}