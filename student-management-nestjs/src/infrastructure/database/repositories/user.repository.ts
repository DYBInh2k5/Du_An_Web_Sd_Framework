import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserRole } from '../../../shared/entities';
import { IUserRepository, UserFilters } from '../../../shared/interfaces';
import { PaginatedResult } from '../../../shared/types';
import { UserDocument } from '../schemas';
import { UserMapper } from '../mappers';

@Injectable()
export class MongoUserRepository implements IUserRepository {
  constructor(
    @InjectModel(UserDocument.name)
    private userModel: Model<UserDocument>,
  ) {}

  async findAll(filters?: UserFilters): Promise<PaginatedResult<User>> {
    const query = this.buildQuery(filters);
    const page = 1;
    const limit = 10;
    const skip = (page - 1) * limit;

    const [documents, total] = await Promise.all([
      this.userModel.find(query).skip(skip).limit(limit).exec(),
      this.userModel.countDocuments(query).exec(),
    ]);

    const users = documents.map(UserMapper.toDomain);

    return {
      data: users,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(id: string): Promise<User | null> {
    const document = await this.userModel.findById(id).exec();
    return document ? UserMapper.toDomain(document) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const document = await this.userModel.findOne({ email }).exec();
    return document ? UserMapper.toDomain(document) : null;
  }

  async findByUsername(username: string): Promise<User | null> {
    const document = await this.userModel.findOne({ username }).exec();
    return document ? UserMapper.toDomain(document) : null;
  }

  async create(user: User): Promise<User> {
    const persistenceData = UserMapper.toPersistence(user);
    const document = new this.userModel(persistenceData);
    const savedDocument = await document.save();
    return UserMapper.toDomain(savedDocument);
  }

  async update(id: string, user: User): Promise<User | null> {
    const persistenceData = UserMapper.toPersistence(user);
    const document = await this.userModel
      .findByIdAndUpdate(id, persistenceData, { new: true })
      .exec();
    return document ? UserMapper.toDomain(document) : null;
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.userModel.deleteOne({ _id: id }).exec();
    return result.deletedCount > 0;
  }

  async count(filters?: UserFilters): Promise<number> {
    const query = this.buildQuery(filters);
    return this.userModel.countDocuments(query).exec();
  }

  async findByRole(role: UserRole): Promise<User[]> {
    const documents = await this.userModel.find({ role }).exec();
    return documents.map(UserMapper.toDomain);
  }

  private buildQuery(filters?: UserFilters): any {
    const query: any = {};

    if (filters) {
      if (filters.username) {
        query.username = { $regex: filters.username, $options: 'i' };
      }
      if (filters.email) {
        query.email = { $regex: filters.email, $options: 'i' };
      }
      if (filters.role) {
        query.role = filters.role;
      }
      if (filters.isActive !== undefined) {
        query.isActive = filters.isActive;
      }
      if (filters.search) {
        query.$or = [
          { username: { $regex: filters.search, $options: 'i' } },
          { email: { $regex: filters.search, $options: 'i' } },
          { firstName: { $regex: filters.search, $options: 'i' } },
          { lastName: { $regex: filters.search, $options: 'i' } },
        ];
      }
    }

    return query;
  }
}