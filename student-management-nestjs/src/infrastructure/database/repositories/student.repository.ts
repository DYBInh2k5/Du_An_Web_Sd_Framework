import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Student } from '../../../shared/entities';
import {
  IStudentRepository,
  StudentFilters,
} from '../../../shared/interfaces';
import { PaginatedResult } from '../../../shared/types';
import { StudentDocument } from '../schemas';
import { StudentMapper } from '../mappers';

@Injectable()
export class MongoStudentRepository implements IStudentRepository {
  constructor(
    @InjectModel(StudentDocument.name)
    private studentModel: Model<StudentDocument>,
  ) {}

  async findAll(filters?: StudentFilters): Promise<PaginatedResult<Student>> {
    const query = this.buildQuery(filters);
    const page = 1;
    const limit = 10;
    const skip = (page - 1) * limit;

    const [documents, total] = await Promise.all([
      this.studentModel.find(query).skip(skip).limit(limit).exec(),
      this.studentModel.countDocuments(query).exec(),
    ]);

    const students = documents.map(StudentMapper.toDomain);

    return {
      data: students,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(id: string): Promise<Student | null> {
    const document = await this.studentModel
      .findOne({ studentId: id })
      .exec();
    return document ? StudentMapper.toDomain(document) : null;
  }

  async findByEmail(email: string): Promise<Student | null> {
    const document = await this.studentModel.findOne({ email }).exec();
    return document ? StudentMapper.toDomain(document) : null;
  }

  async create(student: Student): Promise<Student> {
    const persistenceData = StudentMapper.toPersistence(student);
    const document = new this.studentModel(persistenceData);
    const savedDocument = await document.save();
    return StudentMapper.toDomain(savedDocument);
  }

  async update(id: string, student: Student): Promise<Student | null> {
    const persistenceData = StudentMapper.toPersistence(student);
    const document = await this.studentModel
      .findOneAndUpdate({ studentId: id }, persistenceData, { new: true })
      .exec();
    return document ? StudentMapper.toDomain(document) : null;
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.studentModel
      .deleteOne({ studentId: id })
      .exec();
    return result.deletedCount > 0;
  }

  async count(filters?: StudentFilters): Promise<number> {
    const query = this.buildQuery(filters);
    return this.studentModel.countDocuments(query).exec();
  }

  async findByMajor(major: string): Promise<Student[]> {
    const documents = await this.studentModel.find({ major }).exec();
    return documents.map(StudentMapper.toDomain);
  }

  async findByYear(year: number): Promise<Student[]> {
    const documents = await this.studentModel.find({ year }).exec();
    return documents.map(StudentMapper.toDomain);
  }

  async findHonorStudents(): Promise<Student[]> {
    const documents = await this.studentModel
      .find({ gpa: { $gte: 3.5 } })
      .exec();
    return documents.map(StudentMapper.toDomain);
  }

  async findStudentsOnProbation(): Promise<Student[]> {
    const documents = await this.studentModel
      .find({ gpa: { $lt: 2.0 } })
      .exec();
    return documents.map(StudentMapper.toDomain);
  }

  private buildQuery(filters?: StudentFilters): any {
    const query: any = {};

    if (filters) {
      if (filters.name) {
        query.name = { $regex: filters.name, $options: 'i' };
      }
      if (filters.email) {
        query.email = { $regex: filters.email, $options: 'i' };
      }
      if (filters.major) {
        query.major = filters.major;
      }
      if (filters.year) {
        query.year = filters.year;
      }
      if (filters.minGPA !== undefined) {
        query.gpa = { ...query.gpa, $gte: filters.minGPA };
      }
      if (filters.maxGPA !== undefined) {
        query.gpa = { ...query.gpa, $lte: filters.maxGPA };
      }
      if (filters.isActive !== undefined) {
        query.isActive = filters.isActive;
      }
      if (filters.search) {
        query.$or = [
          { name: { $regex: filters.search, $options: 'i' } },
          { email: { $regex: filters.search, $options: 'i' } },
          { major: { $regex: filters.search, $options: 'i' } },
        ];
      }
    }

    return query;
  }
}