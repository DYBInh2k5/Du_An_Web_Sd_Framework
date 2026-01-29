import { Model, Document } from 'mongoose';
import { PaginatedResult } from '../../../shared/types';

export abstract class BaseRepository<TDocument extends Document> {
  constructor(protected model: Model<TDocument>) {}

  protected async findWithPagination(
    query: any,
    page: number = 1,
    limit: number = 10,
  ): Promise<{ documents: TDocument[]; total: number }> {
    const skip = (page - 1) * limit;

    const [documents, total] = await Promise.all([
      this.model.find(query).skip(skip).limit(limit).exec(),
      this.model.countDocuments(query).exec(),
    ]);

    return { documents, total };
  }

  protected createPaginatedResult<T>(
    data: T[],
    total: number,
    page: number,
    limit: number,
  ): PaginatedResult<T> {
    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  protected buildSearchQuery(searchTerm: string, fields: string[]): any {
    if (!searchTerm) return {};

    return {
      $or: fields.map((field) => ({
        [field]: { $regex: searchTerm, $options: 'i' },
      })),
    };
  }
}