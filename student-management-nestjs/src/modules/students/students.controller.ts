import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBearerAuth } from '@nestjs/swagger';
import { StudentsService } from './students.service';
import { JwtAuthGuard, RolesGuard } from '../../common/guards';
import { Roles, CurrentUser } from '../auth/decorators';
import { UserRole, User } from '../../shared/entities';
import {
  CreateStudentDto,
  UpdateStudentDto,
  StudentResponseDto,
  StudentQueryDto,
} from './dto';

@ApiTags('Students')
@Controller('students')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all students with filtering and pagination' })
  @ApiResponse({
    status: 200,
    description: 'List of students retrieved successfully',
    type: [StudentResponseDto],
  })
  async findAll(@Query() query: StudentQueryDto) {
    return this.studentsService.findAll(query);
  }

  @Get('statistics')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Get student statistics (Admin/Teacher only)' })
  @ApiResponse({
    status: 200,
    description: 'Student statistics retrieved successfully',
  })
  async getStatistics() {
    return this.studentsService.getStatistics();
  }

  @Get('honor-students')
  @ApiOperation({ summary: 'Get honor students (GPA >= 3.5)' })
  @ApiResponse({
    status: 200,
    description: 'Honor students retrieved successfully',
    type: [StudentResponseDto],
  })
  async getHonorStudents() {
    return this.studentsService.getHonorStudents();
  }

  @Get('probation-students')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Get students on probation (Admin/Teacher only)' })
  @ApiResponse({
    status: 200,
    description: 'Students on probation retrieved successfully',
    type: [StudentResponseDto],
  })
  async getStudentsOnProbation() {
    return this.studentsService.getStudentsOnProbation();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get student by ID' })
  @ApiParam({ name: 'id', description: 'Student ID' })
  @ApiResponse({
    status: 200,
    description: 'Student retrieved successfully',
    type: StudentResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Student not found' })
  async findOne(@Param('id') id: string) {
    return this.studentsService.findOne(id);
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Create new student (Admin/Teacher only)' })
  @ApiResponse({
    status: 201,
    description: 'Student created successfully',
    type: StudentResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  async create(@Body() createStudentDto: CreateStudentDto, @CurrentUser() _user: User) {
    return this.studentsService.create(createStudentDto);
  }

  @Put(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Update student (Admin/Teacher only)' })
  @ApiParam({ name: 'id', description: 'Student ID' })
  @ApiResponse({
    status: 200,
    description: 'Student updated successfully',
    type: StudentResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Student not found' })
  async update(@Param('id') id: string, @Body() updateStudentDto: UpdateStudentDto) {
    return this.studentsService.update(id, updateStudentDto);
  }

  @Patch(':id/gpa')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Update student GPA (Admin/Teacher only)' })
  @ApiParam({ name: 'id', description: 'Student ID' })
  @ApiResponse({
    status: 200,
    description: 'Student GPA updated successfully',
    type: StudentResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Student not found' })
  async updateGPA(@Param('id') id: string, @Body('gpa') gpa: number) {
    return this.studentsService.updateGPA(id, gpa);
  }

  @Patch(':id/promote')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Promote student to next year (Admin/Teacher only)' })
  @ApiParam({ name: 'id', description: 'Student ID' })
  @ApiResponse({
    status: 200,
    description: 'Student promoted successfully',
    type: StudentResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Student not found' })
  async promoteStudent(@Param('id') id: string) {
    return this.studentsService.promoteStudent(id);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete student (Admin only)' })
  @ApiParam({ name: 'id', description: 'Student ID' })
  @ApiResponse({ status: 200, description: 'Student deleted successfully' })
  @ApiResponse({ status: 404, description: 'Student not found' })
  async remove(@Param('id') id: string) {
    await this.studentsService.remove(id);
    return { message: 'Student deleted successfully' };
  }
}
