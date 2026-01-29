# Authentication Guide

## Overview

The Student Management API uses JWT (JSON Web Token) based authentication with refresh token rotation for enhanced security.

## Authentication Flow

### 1. User Registration

```bash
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
```

**Response:**
```json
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
```

### 2. User Login

```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response:**
```json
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
```

### 3. Using Access Tokens

Include the access token in the Authorization header for protected endpoints:

```bash
GET /api/students
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 4. Token Refresh

When an access token expires, use the refresh endpoint:

```bash
POST /api/auth/refresh
# Refresh token is automatically sent via HTTP-only cookie
```

**Response:**
```json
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
```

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

```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Invalid credentials",
    "timestamp": "2023-01-01T00:00:00.000Z",
    "path": "/api/auth/login"
  }
}
```

## Client Implementation Examples

### JavaScript/TypeScript

```typescript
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
        'Authorization': `Bearer ${this.accessToken}`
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
            'Authorization': `Bearer ${this.accessToken}`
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
```

### React Hook Example

```typescript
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
        headers: { 'Authorization': `Bearer ${accessToken}` },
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
```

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