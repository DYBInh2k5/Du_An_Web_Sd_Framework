import { User } from '../../../shared/entities';
import { EntityMetadata } from '../../../shared/value-objects';
import { UserDocument } from '../schemas';

export class UserMapper {
  static toDomain(document: UserDocument): User {
    const metadata = new EntityMetadata(
      document.createdAt,
      document.updatedAt,
      document.version,
      document.isActive,
    );

    return new User(
      document._id.toString(),
      document.email,
      document.username,
      document.hashedPassword,
      document.role,
      metadata,
      document.firstName,
      document.lastName,
    );
  }

  static toPersistence(user: User): Partial<UserDocument> {
    return {
      email: user.email,
      username: user.username,
      hashedPassword: user.hashedPassword,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
      isActive: user.metadata.isActive,
      version: user.metadata.version,
      createdAt: user.metadata.createdAt,
      updatedAt: user.metadata.updatedAt,
    };
  }
}