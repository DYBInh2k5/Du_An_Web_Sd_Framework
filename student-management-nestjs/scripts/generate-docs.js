const fs = require('fs');
const path = require('path');

/**
 * Generate comprehensive API documentation
 */
function generateApiDocs() {
  const docsDir = path.join(__dirname, '../docs');
  
  // Ensure docs directory exists
  if (!fs.existsSync(docsDir)) {
    fs.mkdirSync(docsDir, { recursive: true });
  }

  // Generate API overview
  const apiOverview = `
# Student Management API Documentation

## Overview

The Student Management API is a comprehensive RESTful service built with NestJS that provides complete student information management capabilities. The API follows Clean Architecture principles and implements enterprise-level security and validation.

## Base URL

- **Development**: \`http://localhost:3000/api\`
- **Production**: \`https://api.example.com\`

## Authentication

The API uses JWT (JSON Web Token) based authentication with the following features:

- **Access Tokens**: Short-lived tokens (15 minutes) for API access
- **Refresh Tokens**: Long-lived tokens (7 days) stored as HTTP-only cookies
- **Role-based Access Control**: Admin, Teacher, and Student roles with different permissions

### Authentication Flow

1. **Login**: \`POST /auth/login\` with email and password
2. **Get Access Token**: Receive JWT token in response
3. **Use Token**: Include in Authorization header: \`Bearer <token>\`
4. **Refresh**: Automatic refresh via HTTP-only cookies

## API Endpoints

### Authentication Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | \`/auth/login\` | User login | Public |
| POST | \`/auth/register\` | User registration | Public |
| POST | \`/auth/refresh\` | Refresh access token | Public |
| POST | \`/auth/logout\` | Logout current session | Authenticated |
| POST | \`/auth/logout-all\` | Logout all sessions | Authenticated |
| GET | \`/auth/me\` | Get current user profile | Authenticated |
| GET | \`/auth/sessions\` | Get active sessions | Authenticated |

### Student Management Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | \`/students\` | List students with filtering | Authenticated |
| GET | \`/students/statistics\` | Get student statistics | Admin/Teacher |
| GET | \`/students/honor-students\` | Get honor roll students | Authenticated |
| GET | \`/students/probation-students\` | Get students on probation | Admin/Teacher |
| GET | \`/students/:id\` | Get student by ID | Authenticated |
| POST | \`/students\` | Create new student | Admin/Teacher |
| PUT | \`/students/:id\` | Update student | Admin/Teacher |
| PATCH | \`/students/:id/gpa\` | Update student GPA | Admin/Teacher |
| PATCH | \`/students/:id/promote\` | Promote student | Admin/Teacher |
| DELETE | \`/students/:id\` | Delete student | Admin |

### Health Check Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | \`/health\` | System health check | Public |
| GET | \`/health/ready\` | Readiness probe | Public |
| GET | \`/health/live\` | Liveness probe | Public |

## Response Format

All API responses follow a consistent structure:

### Success Response
\`\`\`json
{
  "success": true,
  "data": {
    // Response data
  },
  "message": "Operation successful"
}
\`\`\`

### Error Response
\`\`\`json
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
\`\`\`

## Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| \`VALIDATION_ERROR\` | 400 | Input validation failed |
| \`UNAUTHORIZED\` | 401 | Authentication required |
| \`FORBIDDEN\` | 403 | Insufficient permissions |
| \`NOT_FOUND\` | 404 | Resource not found |
| \`CONFLICT\` | 409 | Resource already exists |
| \`INTERNAL_ERROR\` | 500 | Internal server error |

## Rate Limiting

The API implements rate limiting to prevent abuse:

- **Authentication endpoints**: 5 requests per minute per IP
- **General endpoints**: 100 requests per minute per user
- **File upload endpoints**: 10 requests per minute per user

## Data Models

### Student Model

\`\`\`json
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
\`\`\`

### User Model

\`\`\`json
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
\`\`\`

## Pagination

List endpoints support pagination with the following parameters:

- \`page\`: Page number (default: 1)
- \`limit\`: Items per page (default: 10, max: 100)

### Pagination Response

\`\`\`json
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
\`\`\`

## Filtering and Search

### Student Filtering

The \`GET /students\` endpoint supports advanced filtering:

- \`search\`: Text search across name, email, and major
- \`major\`: Filter by specific major
- \`year\`: Filter by academic year (1-6)
- \`minGPA\` / \`maxGPA\`: GPA range filtering
- \`isActive\`: Filter by active status

### Example Requests

\`\`\`bash
# Get all Computer Science students
GET /api/students?major=Computer%20Science

# Search for students with GPA above 3.5
GET /api/students?minGPA=3.5

# Get second year students
GET /api/students?year=2

# Combined filtering
GET /api/students?major=Computer%20Science&year=2&minGPA=3.0
\`\`\`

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
2. Install dependencies: \`npm install\`
3. Set up environment variables
4. Start MongoDB and Redis
5. Run the application: \`npm run start:dev\`

### API Documentation

- **Swagger UI**: \`http://localhost:3000/api/docs\`
- **OpenAPI JSON**: \`http://localhost:3000/api/docs-json\`

### Testing

- Unit tests: \`npm run test\`
- E2E tests: \`npm run test:e2e\`
- Coverage: \`npm run test:cov\`

## Support

For API support and questions:

- **Email**: support@example.com
- **Documentation**: \`/api/docs\`
- **GitHub Issues**: [Repository Issues](https://github.com/example/repo/issues)
`;

  // Write API overview
  fs.writeFileSync(path.join(docsDir, 'api-overview.md'), apiOverview.trim());

  // Generate authentication guide
  const authGuide = `
# Authentication Guide

## Overview

The Student Management API uses JWT (JSON Web Token) based authentication with refresh token rotation for enhanced security.

## Authentication Flow

### 1. User Registration

\`\`\`bash
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "username": "johndoe",
  "password": "securePassword123",
  "firstName": "John",
  "lastName": "Doe",
  "role": "student"
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "user123",
      "email": "user@example.com",
      "username": "johndoe",
      "role": "student",
      "fullName": "John Doe"
    }
  },
  "message": "Registration successful"
}
\`\`\`

### 2. User Login

\`\`\`bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securePassword123"
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "user123",
      "email": "user@example.com",
      "username": "johndoe",
      "role": "student",
      "fullName": "John Doe"
    }
  },
  "message": "Login successful"
}
\`\`\`

### 3. Using Access Tokens

Include the access token in the Authorization header for protected endpoints:

\`\`\`bash
GET /api/students
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
\`\`\`

### 4. Token Refresh

When an access token expires, use the refresh endpoint:

\`\`\`bash
POST /api/auth/refresh
# Refresh token is automatically sent via HTTP-only cookie
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "user123",
      "email": "user@example.com",
      "username": "johndoe",
      "role": "student",
      "fullName": "John Doe"
    }
  },
  "message": "Token refreshed successfully"
}
\`\`\`

## Role-Based Access Control

### Roles

- **Student**: Can view student information and own profile
- **Teacher**: Can manage students, view statistics, update grades
- **Admin**: Full system access including user management and student deletion

### Permission Matrix

| Endpoint | Student | Teacher | Admin |
|----------|---------|---------|-------|
| GET /students | ✅ | ✅ | ✅ |
| GET /students/:id | ✅ | ✅ | ✅ |
| POST /students | ❌ | ✅ | ✅ |
| PUT /students/:id | ❌ | ✅ | ✅ |
| DELETE /students/:id | ❌ | ❌ | ✅ |
| GET /students/statistics | ❌ | ✅ | ✅ |
| GET /students/probation-students | ❌ | ✅ | ✅ |

## Security Best Practices

### Token Management

1. **Access Tokens**: Short-lived (15 minutes) for API access
2. **Refresh Tokens**: Long-lived (7 days) stored as HTTP-only cookies
3. **Token Rotation**: New refresh token issued on each refresh
4. **Secure Storage**: Refresh tokens stored securely with HttpOnly, Secure, SameSite flags

### Session Management

- Multiple device support
- Session tracking with device information
- Logout from single device or all devices
- Session revocation on security events

### Error Handling

Authentication errors return structured responses:

\`\`\`json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Invalid credentials",
    "timestamp": "2023-01-01T00:00:00.000Z",
    "path": "/api/auth/login"
  }
}
\`\`\`

## Client Implementation Examples

### JavaScript/TypeScript

\`\`\`typescript
class ApiClient {
  private accessToken: string | null = null;

  async login(email: string, password: string) {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
      credentials: 'include' // Important for refresh token cookies
    });

    const data = await response.json();
    if (data.success) {
      this.accessToken = data.data.accessToken;
    }
    return data;
  }

  async makeAuthenticatedRequest(url: string, options: RequestInit = {}) {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        'Authorization': \`Bearer \${this.accessToken}\`
      },
      credentials: 'include'
    });

    if (response.status === 401) {
      // Try to refresh token
      const refreshed = await this.refreshToken();
      if (refreshed) {
        // Retry original request
        return fetch(url, {
          ...options,
          headers: {
            ...options.headers,
            'Authorization': \`Bearer \${this.accessToken}\`
          },
          credentials: 'include'
        });
      }
    }

    return response;
  }

  async refreshToken() {
    const response = await fetch('/api/auth/refresh', {
      method: 'POST',
      credentials: 'include'
    });

    const data = await response.json();
    if (data.success) {
      this.accessToken = data.data.accessToken;
      return true;
    }
    return false;
  }
}
\`\`\`

### React Hook Example

\`\`\`typescript
import { useState, useEffect, createContext, useContext } from 'react';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  const login = async (email: string, password: string) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        credentials: 'include'
      });

      const data = await response.json();
      if (data.success) {
        setUser(data.data.user);
        setAccessToken(data.data.accessToken);
        return true;
      }
    } catch (error) {
      console.error('Login error:', error);
    }
    return false;
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { 'Authorization': \`Bearer \${accessToken}\` },
        credentials: 'include'
      });
    } finally {
      setUser(null);
      setAccessToken(null);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      login,
      logout,
      isAuthenticated: !!user
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
\`\`\`

## Troubleshooting

### Common Issues

1. **401 Unauthorized**: Check if access token is included and valid
2. **403 Forbidden**: User doesn't have required permissions
3. **Token Expired**: Use refresh endpoint to get new access token
4. **CORS Issues**: Ensure credentials are included in requests

### Debug Tips

1. Check browser network tab for request headers
2. Verify refresh token cookie is being sent
3. Check token expiration times
4. Validate user roles and permissions
`;

  fs.writeFileSync(path.join(docsDir, 'authentication.md'), authGuide.trim());

  console.log('✅ API documentation generated successfully!');
  console.log('📁 Documentation files created in:', docsDir);
  console.log('📄 Files generated:');
  console.log('  - api-overview.md');
  console.log('  - authentication.md');
}

// Run the documentation generator
if (require.main === module) {
  generateApiDocs();
}

module.exports = { generateApiDocs };