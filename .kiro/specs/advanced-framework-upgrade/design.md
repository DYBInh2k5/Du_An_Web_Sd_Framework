# Design Document

## Overview

This design document outlines the comprehensive upgrade of the existing student management system from Express + React to NestJS + Next.js with enterprise-level architecture, advanced features, and production-ready deployment capabilities. The upgrade focuses on scalability, maintainability, performance, and developer experience while maintaining all existing functionality.

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Client Layer                             │
├─────────────────────────────────────────────────────────────┤
│  Next.js Frontend (SSR/SSG)                               │
│  - Pages with SSR/SSG                                     │
│  - API Routes (BFF Pattern)                               │
│  - Static Assets Optimization                             │
│  - SEO & Performance Optimization                         │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP/WebSocket
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    API Gateway                              │
├─────────────────────────────────────────────────────────────┤
│  NestJS Backend (Clean Architecture)                      │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Presentation Layer                     │   │
│  │  - Controllers                                      │   │
│  │  - Guards (Auth/Authorization)                     │   │
│  │  - Interceptors (Logging/Transform)                │   │
│  │  - Pipes (Validation/Transform)                    │   │
│  │  - DTOs (Data Transfer Objects)                    │   │
│  └─────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Application Layer                      │   │
│  │  - Use Cases / Services                            │   │
│  │  - Application Services                            │   │
│  │  - Command/Query Handlers                          │   │
│  └─────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Domain Layer                           │   │
│  │  - Entities                                         │   │
│  │  - Value Objects                                    │   │
│  │  - Domain Services                                 │   │
│  │  - Repository Interfaces                           │   │
│  └─────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Infrastructure Layer                   │   │
│  │  - Database Repositories                           │   │
│  │  - External Services                               │   │
│  │  - File Storage                                    │   │
│  │  - Email Service                                   │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Data Layer                               │
├─────────────────────────────────────────────────────────────┤
│  - MongoDB (Primary Database)                             │
│  - Redis (Caching & Sessions)                             │
│  - File Storage (AWS S3 / Local)                          │
│  - Email Service (SendGrid / SMTP)                        │
└─────────────────────────────────────────────────────────────┘
```

### Clean Architecture Principles

1. **Dependency Inversion**: High-level modules don't depend on low-level modules
2. **Separation of Concerns**: Each layer has a single responsibility
3. **Testability**: Business logic is isolated and easily testable
4. **Framework Independence**: Core business logic doesn't depend on frameworks

## Components and Interfaces

### Backend Components (NestJS)

#### 1. Module Structure
```typescript
src/
├── app.module.ts                 # Root module
├── common/                       # Shared utilities
│   ├── decorators/
│   ├── filters/
│   ├── guards/
│   ├── interceptors/
│   └── pipes/
├── config/                       # Configuration
│   ├── database.config.ts
│   ├── jwt.config.ts
│   └── app.config.ts
├── modules/
│   ├── auth/                     # Authentication module
│   │   ├── auth.module.ts
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── dto/
│   │   ├── guards/
│   │   └── strategies/
│   ├── students/                 # Students module
│   │   ├── students.module.ts
│   │   ├── students.controller.ts
│   │   ├── students.service.ts
│   │   ├── dto/
│   │   ├── entities/
│   │   └── repositories/
│   └── users/                    # Users module
├── shared/                       # Shared domain
│   ├── entities/
│   ├── interfaces/
│   └── types/
└── infrastructure/               # External concerns
    ├── database/
    ├── storage/
    └── email/
```

#### 2. Key Interfaces

```typescript
// Repository Pattern
interface IStudentRepository {
  findAll(filters: StudentFilters): Promise<PaginatedResult<Student>>;
  findById(id: string): Promise<Student>;
  create(student: CreateStudentDto): Promise<Student>;
  update(id: string, student: UpdateStudentDto): Promise<Student>;
  delete(id: string): Promise<void>;
}

// Use Case Pattern
interface IStudentService {
  getStudents(query: GetStudentsQuery): Promise<PaginatedResult<StudentDto>>;
  getStudent(id: string): Promise<StudentDto>;
  createStudent(dto: CreateStudentDto): Promise<StudentDto>;
  updateStudent(id: string, dto: UpdateStudentDto): Promise<StudentDto>;
  deleteStudent(id: string): Promise<void>;
}
```

### Frontend Components (Next.js)

#### 1. Project Structure
```typescript
src/
├── app/                          # App Router (Next.js 13+)
│   ├── layout.tsx               # Root layout
│   ├── page.tsx                 # Home page
│   ├── login/
│   │   └── page.tsx
│   ├── students/
│   │   ├── page.tsx             # Students list
│   │   ├── [id]/
│   │   │   └── page.tsx         # Student detail
│   │   └── create/
│   │       └── page.tsx         # Create student
│   └── api/                     # API routes (BFF)
│       ├── auth/
│       └── students/
├── components/                   # Reusable components
│   ├── ui/                      # Base UI components
│   ├── forms/                   # Form components
│   └── layouts/                 # Layout components
├── lib/                         # Utilities
│   ├── api.ts                   # API client
│   ├── auth.ts                  # Auth utilities
│   └── utils.ts                 # General utilities
├── hooks/                       # Custom hooks
├── providers/                   # Context providers
└── types/                       # TypeScript types
```

#### 2. Key Features
- **SSR/SSG**: Server-side rendering for better performance and SEO
- **API Routes**: Backend-for-Frontend pattern
- **Image Optimization**: Next.js Image component
- **Code Splitting**: Automatic code splitting
- **TypeScript**: Full type safety

## Data Models

### Enhanced Entity Models

```typescript
// Domain Entity
export class Student {
  constructor(
    public readonly id: StudentId,
    public readonly personalInfo: PersonalInfo,
    public readonly academicInfo: AcademicInfo,
    public readonly contactInfo: ContactInfo,
    public readonly metadata: EntityMetadata
  ) {}

  updateGPA(newGPA: number): Student {
    // Business logic for GPA updates
    if (newGPA < 0 || newGPA > 4) {
      throw new InvalidGPAError('GPA must be between 0 and 4');
    }
    
    return new Student(
      this.id,
      this.personalInfo,
      this.academicInfo.updateGPA(newGPA),
      this.contactInfo,
      this.metadata.touch()
    );
  }
}

// Value Objects
export class PersonalInfo {
  constructor(
    public readonly name: string,
    public readonly dateOfBirth: Date,
    public readonly gender: Gender,
    public readonly avatar?: string
  ) {
    this.validate();
  }

  private validate(): void {
    if (!this.name || this.name.trim().length < 2) {
      throw new ValidationError('Name must be at least 2 characters');
    }
  }
}

export class AcademicInfo {
  constructor(
    public readonly major: string,
    public readonly year: number,
    public readonly gpa: number,
    public readonly enrollmentDate: Date
  ) {
    this.validate();
  }

  updateGPA(newGPA: number): AcademicInfo {
    return new AcademicInfo(
      this.major,
      this.year,
      newGPA,
      this.enrollmentDate
    );
  }

  private validate(): void {
    if (this.gpa < 0 || this.gpa > 4) {
      throw new ValidationError('GPA must be between 0 and 4');
    }
    if (this.year < 1 || this.year > 6) {
      throw new ValidationError('Year must be between 1 and 6');
    }
  }
}
```

### Database Schema (MongoDB with Mongoose)

```typescript
@Schema({ timestamps: true })
export class StudentDocument {
  @Prop({ required: true, trim: true, minlength: 2, maxlength: 100 })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true })
  email: string;

  @Prop({ required: true, match: /^(\+84|84|0)[3|5|7|8|9][0-9]{8}$/ })
  phone: string;

  @Prop({ required: true, enum: Object.values(Major) })
  major: Major;

  @Prop({ required: true, min: 1, max: 6 })
  year: number;

  @Prop({ required: true, min: 0, max: 4 })
  gpa: number;

  @Prop({ enum: Object.values(Gender), default: Gender.OTHER })
  gender: Gender;

  @Prop()
  dateOfBirth: Date;

  @Prop({ type: AddressSchema })
  address: Address;

  @Prop({ default: '👤' })
  avatar: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop([{ type: NoteSchema }])
  notes: Note[];

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Reflection

After reviewing all properties identified in the prework, I've identified several areas where properties can be consolidated:

- **Validation properties** (3.1, 3.3, 1.4) can be combined into comprehensive input validation properties
- **Authentication properties** (6.1, 6.2, 6.4, 6.5) can be grouped into token management properties  
- **API documentation properties** (2.2, 2.4, 2.5) can be consolidated into documentation completeness properties
- **Performance properties** (4.1, 4.4, 5.3, 5.5) can be combined into optimization properties

The following properties represent the unique, non-redundant validation requirements:

**Property 1: Input validation completeness**
*For any* API endpoint that accepts input data, all validation rules defined in DTOs should be properly enforced and return structured error messages for invalid inputs
**Validates: Requirements 1.4, 3.1, 3.3**

**Property 2: Authentication token management**
*For any* user authentication flow, the system should provide both access and refresh tokens, automatically refresh expired tokens, and properly invalidate tokens on logout
**Validates: Requirements 6.1, 6.2, 6.5**

**Property 3: API documentation completeness**
*For any* API endpoint, the generated Swagger documentation should include complete request/response schemas, examples, and authentication requirements that match the actual implementation
**Validates: Requirements 2.2, 2.4, 2.5**

**Property 4: Server-side rendering consistency**
*For any* Next.js page, the initial server-rendered HTML should contain the same content as the client-rendered version, ensuring SEO and performance benefits
**Validates: Requirements 4.1, 4.2**

**Property 5: Error handling categorization**
*For any* error that occurs in the system, it should be properly categorized (validation, business logic, system error) and return appropriate HTTP status codes with user-friendly messages
**Validates: Requirements 3.2, 3.4**

**Property 6: File upload validation and optimization**
*For any* file upload operation, the system should validate file type and size constraints, optimize images appropriately, and store files securely
**Validates: Requirements 8.1**

**Property 7: Real-time communication reliability**
*For any* WebSocket connection, the system should maintain connection state, handle reconnections gracefully, and deliver real-time updates consistently
**Validates: Requirements 8.5**

**Property 8: Security token storage**
*For any* authentication token, refresh tokens should be stored as secure HTTP-only cookies while access tokens should be handled appropriately for client-side use
**Validates: Requirements 6.4**

**Property 9: Performance optimization compliance**
*For any* page load, critical resources should be prioritized, non-critical resources should be lazy-loaded, and appropriate caching headers should be set
**Validates: Requirements 5.3, 5.5**

**Property 10: Export functionality accuracy**
*For any* data export operation (PDF or Excel), the exported file should contain accurate data that matches the source data and proper formatting
**Validates: Requirements 8.4**

## Error Handling

### Exception Hierarchy

```typescript
// Base exception classes
export abstract class DomainException extends Error {
  abstract readonly code: string;
  abstract readonly statusCode: number;
}

export class ValidationException extends DomainException {
  readonly code = 'VALIDATION_ERROR';
  readonly statusCode = 400;
  
  constructor(
    message: string,
    public readonly field?: string,
    public readonly value?: any
  ) {
    super(message);
  }
}

export class BusinessLogicException extends DomainException {
  readonly code = 'BUSINESS_LOGIC_ERROR';
  readonly statusCode = 422;
}

export class NotFoundError extends DomainException {
  readonly code = 'NOT_FOUND';
  readonly statusCode = 404;
}
```

### Global Exception Filter

```typescript
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = 500;
    let message = 'Internal server error';
    let code = 'INTERNAL_ERROR';
    let details: any = undefined;

    if (exception instanceof DomainException) {
      status = exception.statusCode;
      message = exception.message;
      code = exception.code;
    } else if (exception instanceof ValidationError) {
      status = 400;
      message = 'Validation failed';
      code = 'VALIDATION_ERROR';
      details = exception.getResponse();
    }

    // Log error with context
    this.logger.error({
      message,
      code,
      status,
      path: request.url,
      method: request.method,
      timestamp: new Date().toISOString(),
      stack: exception instanceof Error ? exception.stack : undefined,
    });

    response.status(status).json({
      success: false,
      error: {
        code,
        message,
        details,
        timestamp: new Date().toISOString(),
        path: request.url,
      },
    });
  }
}
```

## Testing Strategy

### Dual Testing Approach

The system will implement both unit testing and property-based testing approaches:

**Unit Testing:**
- **NestJS Backend**: Jest with supertest for API testing
- **Next.js Frontend**: Jest with React Testing Library for component testing
- **Integration Tests**: Test complete workflows end-to-end
- **E2E Tests**: Playwright for critical user journeys

**Property-Based Testing:**
- **Library**: fast-check for JavaScript/TypeScript property-based testing
- **Configuration**: Minimum 100 iterations per property test
- **Tagging**: Each property-based test tagged with format: `**Feature: advanced-framework-upgrade, Property {number}: {property_text}**`
- **Coverage**: Each correctness property implemented by a single property-based test

**Testing Requirements:**
- Unit tests verify specific examples and edge cases
- Property tests verify universal properties across all inputs
- Integration tests cover API workflows and database interactions
- E2E tests validate complete user journeys
- Minimum 80% code coverage for both frontend and backend
- Automated testing in CI/CD pipeline

### Test Structure

```typescript
// Example property-based test
describe('Student API Validation', () => {
  it('should validate all student input data properly', async () => {
    // **Feature: advanced-framework-upgrade, Property 1: Input validation completeness**
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          name: fc.string({ minLength: 1, maxLength: 200 }),
          email: fc.emailAddress(),
          gpa: fc.float({ min: -1, max: 5 }),
          year: fc.integer({ min: 0, max: 10 }),
        }),
        async (studentData) => {
          const response = await request(app.getHttpServer())
            .post('/students')
            .send(studentData);

          if (isValidStudentData(studentData)) {
            expect(response.status).toBe(201);
          } else {
            expect(response.status).toBe(400);
            expect(response.body.error.code).toBe('VALIDATION_ERROR');
            expect(response.body.error.details).toBeDefined();
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

### Advanced Testing Features

1. **Test Containers**: Use Docker containers for integration testing
2. **Mock Services**: Mock external services (email, file storage)
3. **Test Data Factories**: Generate realistic test data
4. **Performance Testing**: Load testing with Artillery or k6
5. **Security Testing**: OWASP ZAP integration for security scanning

This comprehensive design provides the foundation for building an enterprise-level student management system with modern architecture, advanced features, and production-ready capabilities.