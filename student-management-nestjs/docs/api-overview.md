# Student Management API Documentation

## Overview

The Student Management API is a comprehensive RESTful service built with NestJS that provides complete student information management capabilities. The API follows Clean Architecture principles and implements enterprise-level security and validation.

## Base URL

- **Development**: `http://localhost:3000/api`
- **Production**: `https://api.example.com`

## Authentication

The API uses JWT (JSON Web Token) based authentication with the following features:

- **Access Tokens**: Short-lived tokens (15 minutes) for API access
- **Refresh Tokens**: Long-lived tokens (7 days) stored as HTTP-only cookies
- **Role-based Access Control**: Admin, Teacher, and Student roles with different permissions

### Authentication Flow

1. **Login**: `POST /auth/login` with email and password
2. **Get Access Token**: Receive JWT token in response
3. **Use Token**: Include in Authorization header: `Bearer <token>`
4. **Refresh**: Automatic refresh via HTTP-only cookies

## API Endpoints

### Authentication Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/auth/login` | User login | Public |
| POST | `/auth/register` | User registration | Public |
| POST | `/auth/refresh` | Refresh access token | Public |
| POST | `/auth/logout` | Logout current session | Authenticated |
| POST | `/auth/logout-all` | Logout all sessions | Authenticated |
| GET | `/auth/me` | Get current user profile | Authenticated |
| GET | `/auth/sessions` | Get active sessions | Authenticated |

### Student Management Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/students` | List students with filtering | Authenticated |
| GET | `/students/statistics` | Get student statistics | Admin/Teacher |
| GET | `/students/honor-students` | Get honor roll students | Authenticated |
| GET | `/students/probation-students` | Get students on probation | Admin/Teacher |
| GET | `/students/:id` | Get student by ID | Authenticated |
| POST | `/students` | Create new student | Admin/Teacher |
| PUT | `/students/:id` | Update student | Admin/Teacher |
| PATCH | `/students/:id/gpa` | Update student GPA | Admin/Teacher |
| PATCH | `/students/:id/promote` | Promote student | Admin/Teacher |
| DELETE | `/students/:id` | Delete student | Admin |

### Health Check Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/health` | System health check | Public |
| GET | `/health/ready` | Readiness probe | Public |
| GET | `/health/live` | Liveness probe | Public |

## Response Format

All API responses follow a consistent structure:

### Success Response
```json
{
  "success": true,
  "data": {
    // Response data
  },
  "message": "Operation successful"
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Error description",
    "details": {
      // Additional error details
    },
    "timestamp": "2023-01-01T00:00:00.000Z",
    "path": "/api/endpoint",
    "method": "GET"
  }
}
```

## Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `VALIDATION_ERROR` | 400 | Input validation failed |
| `UNAUTHORIZED` | 401 | Authentication required |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `CONFLICT` | 409 | Resource already exists |
| `INTERNAL_ERROR` | 500 | Internal server error |

## Rate Limiting

The API implements rate limiting to prevent abuse:

- **Authentication endpoints**: 5 requests per minute per IP
- **General endpoints**: 100 requests per minute per user
- **File upload endpoints**: 10 requests per minute per user

## Data Models

### Student Model

```json
{
  "id": "STU001",
  "personalInfo": {
    "name": "John Doe",
    "dateOfBirth": "2000-05-15",
    "gender": "male",
    "age": 23
  },
  "academicInfo": {
    "major": "Computer Science",
    "year": 2,
    "gpa": 3.5,
    "gradeLevel": "Sophomore",
    "academicStatus": "Good Standing"
  },
  "contactInfo": {
    "email": "john.doe@example.com",
    "phone": "0987654321",
    "address": {
      "street": "123 Main Street",
      "city": "Ho Chi Minh City",
      "state": "Ho Chi Minh",
      "zipCode": "70000",
      "country": "Vietnam"
    }
  },
  "metadata": {
    "enrollmentDate": "2022-09-01",
    "isActive": true,
    "notes": "Excellent student",
    "createdAt": "2023-01-01T00:00:00.000Z",
    "updatedAt": "2023-01-01T00:00:00.000Z"
  }
}
```

### User Model

```json
{
  "id": "user123",
  "email": "user@example.com",
  "username": "johndoe",
  "role": "student",
  "firstName": "John",
  "lastName": "Doe",
  "fullName": "John Doe",
  "isActive": true,
  "createdAt": "2023-01-01T00:00:00.000Z",
  "updatedAt": "2023-01-01T00:00:00.000Z"
}
```

## Pagination

List endpoints support pagination with the following parameters:

- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10, max: 100)

### Pagination Response

```json
{
  "success": true,
  "data": {
    "items": [...],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 100,
      "pages": 10,
      "hasNext": true,
      "hasPrev": false
    }
  }
}
```

## Filtering and Search

### Student Filtering

The `GET /students` endpoint supports advanced filtering:

- `search`: Text search across name, email, and major
- `major`: Filter by specific major
- `year`: Filter by academic year (1-6)
- `minGPA` / `maxGPA`: GPA range filtering
- `isActive`: Filter by active status

### Example Requests

```bash
# Get all Computer Science students
GET /api/students?major=Computer%20Science

# Search for students with GPA above 3.5
GET /api/students?minGPA=3.5

# Get second year students
GET /api/students?year=2

# Combined filtering
GET /api/students?major=Computer%20Science&year=2&minGPA=3.0
```

## Security

### Authentication

- JWT tokens with RS256 signing
- Access tokens expire in 15 minutes
- Refresh tokens expire in 7 days
- HTTP-only cookies for refresh tokens

### Authorization

- Role-based access control (RBAC)
- Route-level permission checks
- Resource-level authorization

### Data Protection

- Input validation and sanitization
- SQL injection prevention
- XSS protection
- CSRF protection with SameSite cookies

## Development

### Local Setup

1. Clone the repository
2. Install dependencies: `npm install`
3. Set up environment variables
4. Start MongoDB and Redis
5. Run the application: `npm run start:dev`

### API Documentation

- **Swagger UI**: `http://localhost:3000/api/docs`
- **OpenAPI JSON**: `http://localhost:3000/api/docs-json`

### Testing

- Unit tests: `npm run test`
- E2E tests: `npm run test:e2e`
- Coverage: `npm run test:cov`

## Support

For API support and questions:

- **Email**: support@example.com
- **Documentation**: `/api/docs`
- **GitHub Issues**: [Repository Issues](https://github.com/example/repo/issues)