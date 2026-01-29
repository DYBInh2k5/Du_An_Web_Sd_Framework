# Student Management System - NestJS Backend

Advanced student management system built with NestJS, following Clean Architecture principles and enterprise-level patterns.

## 🚀 Features

- **Clean Architecture**: Separation of concerns with proper layering
- **Modular Design**: Separate modules for Auth, Students, and Users
- **TypeScript**: Full type safety with strict configuration
- **Swagger Documentation**: Interactive API documentation at `/api/docs`
- **Global Exception Handling**: Structured error responses
- **Request/Response Transformation**: Consistent API responses
- **Validation**: Input validation with class-validator
- **Logging**: Request logging with interceptors
- **Configuration Management**: Environment-based configuration

## 📁 Project Structure

```
src/
├── app.module.ts                 # Root module
├── main.ts                       # Application entry point
├── common/                       # Shared utilities
│   ├── decorators/              # Custom decorators
│   ├── filters/                 # Exception filters
│   ├── guards/                  # Authentication guards
│   ├── interceptors/            # Request/response interceptors
│   └── pipes/                   # Validation pipes
├── config/                      # Configuration modules
│   ├── app.config.ts           # Application configuration
│   ├── database.config.ts      # Database configuration
│   └── jwt.config.ts           # JWT configuration
├── modules/                     # Feature modules
│   ├── auth/                   # Authentication module
│   ├── students/               # Students module
│   └── users/                  # Users module
├── shared/                     # Shared domain
│   ├── entities/               # Base entities
│   ├── interfaces/             # Common interfaces
│   └── types/                  # TypeScript types
└── infrastructure/             # External concerns
    ├── database/               # Database configuration
    ├── storage/                # File storage (future)
    └── email/                  # Email service (future)
```

## 🛠️ Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```
   
   Update the `.env` file with your configuration:
   ```env
   NODE_ENV=development
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/student-management
   JWT_SECRET=your-super-secret-jwt-key
   ```

3. **Build the application:**
   ```bash
   npm run build
   ```

## 🚀 Running the Application

### Development Mode
```bash
npm run start:dev
```

### Production Mode
```bash
npm run start:prod
```

### Testing Setup (without database)
```bash
node test-setup-no-db.js
```

## 📚 API Documentation

Once the application is running, you can access the interactive Swagger documentation at:
```
http://localhost:3000/api/docs
```

## 🔧 Available Scripts

- `npm run build` - Build the application
- `npm run start` - Start the application
- `npm run start:dev` - Start in development mode with hot reload
- `npm run start:prod` - Start in production mode
- `npm run test` - Run unit tests
- `npm run test:e2e` - Run end-to-end tests
- `npm run test:cov` - Run tests with coverage

## 🏗️ Architecture

This application follows Clean Architecture principles:

### Layers:
1. **Presentation Layer**: Controllers, Guards, Interceptors, Pipes, DTOs
2. **Application Layer**: Use Cases, Services, Command/Query Handlers
3. **Domain Layer**: Entities, Value Objects, Domain Services, Repository Interfaces
4. **Infrastructure Layer**: Database Repositories, External Services, File Storage

### Key Principles:
- **Dependency Inversion**: High-level modules don't depend on low-level modules
- **Separation of Concerns**: Each layer has a single responsibility
- **Testability**: Business logic is isolated and easily testable
- **Framework Independence**: Core business logic doesn't depend on frameworks

## 🔐 Authentication

The system uses JWT-based authentication with:
- Access tokens (short-lived)
- Refresh tokens (long-lived)
- Secure HTTP-only cookies for refresh tokens
- Role-based authorization

## 📊 Database

- **Primary Database**: MongoDB with Mongoose ODM
- **Caching**: Redis (configured for future use)
- **Connection**: Automatic retry and health checks

## 🧪 Testing

The application includes comprehensive testing setup:
- **Unit Tests**: Jest with coverage reporting
- **Integration Tests**: Supertest for API testing
- **Property-Based Tests**: fast-check for advanced testing
- **E2E Tests**: Playwright for end-to-end testing

## 🚀 Deployment

The application is containerized and ready for deployment:
- Docker support
- Environment-specific configurations
- Health check endpoints
- Monitoring and logging integration

## 📝 Development Guidelines

1. **Code Style**: ESLint + Prettier with pre-commit hooks
2. **TypeScript**: Strict mode enabled
3. **Testing**: Minimum 80% code coverage
4. **Documentation**: Swagger decorators for all endpoints
5. **Error Handling**: Structured error responses
6. **Logging**: Request/response logging with correlation IDs

## 🔄 Next Steps

This is the foundation setup. The next phases will include:
1. Domain entities and value objects
2. Repository implementations
3. Advanced authentication
4. File upload and storage
5. Real-time features with WebSocket
6. Email notifications
7. Data export functionality
8. Performance optimization
9. Production deployment

## 🤝 Contributing

1. Follow the established architecture patterns
2. Write tests for new features
3. Update documentation
4. Use conventional commit messages
5. Ensure all tests pass before submitting PRs

## 📄 License

This project is licensed under the MIT License.