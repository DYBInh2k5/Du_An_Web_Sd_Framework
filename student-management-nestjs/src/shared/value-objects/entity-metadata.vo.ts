export class EntityMetadata {
  constructor(
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
    public readonly version: number = 1,
    public readonly isActive: boolean = true,
  ) {}

  touch(): EntityMetadata {
    return new EntityMetadata(
      this.createdAt,
      new Date(),
      this.version + 1,
      this.isActive,
    );
  }

  deactivate(): EntityMetadata {
    return new EntityMetadata(
      this.createdAt,
      new Date(),
      this.version + 1,
      false,
    );
  }

  activate(): EntityMetadata {
    return new EntityMetadata(
      this.createdAt,
      new Date(),
      this.version + 1,
      true,
    );
  }

  static create(): EntityMetadata {
    const now = new Date();
    return new EntityMetadata(now, now, 1, true);
  }

  equals(other: EntityMetadata): boolean {
    return (
      this.createdAt.getTime() === other.createdAt.getTime() &&
      this.updatedAt.getTime() === other.updatedAt.getTime() &&
      this.version === other.version &&
      this.isActive === other.isActive
    );
  }
}