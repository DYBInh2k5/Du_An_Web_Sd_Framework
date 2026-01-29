const { NestFactory } = require('@nestjs/core');
const { SwaggerModule, DocumentBuilder } = require('@nestjs/swagger');
const fs = require('fs');
const path = require('path');

/**
 * Generate OpenAPI specification file
 */
async function generateOpenApiSpec() {
  try {
    // Import the AppModule dynamically
    const { AppModule } = await import('../dist/app.module.js');
    
    // Create NestJS application
    const app = await NestFactory.create(AppModule, {
      logger: false, // Disable logging for script
    });

    // Configure Swagger
    const config = new DocumentBuilder()
      .setTitle('Student Management API')
      .setDescription('Advanced Student Management System with NestJS')
      .setVersion('1.0.0')
      .setContact(
        'API Support',
        'https://example.com/support',
        'support@example.com'
      )
      .setLicense(
        'MIT License',
        'https://opensource.org/licenses/MIT'
      )
      .addServer('http://localhost:3000/api', 'Development Server')
      .addServer('https://api.example.com', 'Production Server')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          name: 'JWT',
          description: 'Enter JWT token',
          in: 'header',
        },
        'JWT-auth'
      )
      .addCookieAuth(
        'refreshToken',
        {
          type: 'apiKey',
          in: 'cookie',
          name: 'refreshToken',
          description: 'Refresh token stored in HTTP-only cookie',
        }
      )
      .addTag('Authentication', 'User authentication and session management')
      .addTag('Students', 'Student management operations')
      .addTag('Users', 'User management operations')
      .addTag('Health', 'System health and monitoring endpoints')
      .build();

    // Generate OpenAPI document
    const document = SwaggerModule.createDocument(app, config, {
      operationIdFactory: (controllerKey, methodKey) => methodKey,
      deepScanRoutes: true,
    });

    // Ensure docs directory exists
    const docsDir = path.join(__dirname, '../docs');
    if (!fs.existsSync(docsDir)) {
      fs.mkdirSync(docsDir, { recursive: true });
    }

    // Write OpenAPI JSON
    const openApiPath = path.join(docsDir, 'openapi.json');
    fs.writeFileSync(openApiPath, JSON.stringify(document, null, 2));

    // Write OpenAPI YAML
    const yaml = require('js-yaml');
    const openApiYamlPath = path.join(docsDir, 'openapi.yaml');
    fs.writeFileSync(openApiYamlPath, yaml.dump(document));

    // Generate Postman collection
    await generatePostmanCollection(document, docsDir);

    // Generate API client examples
    await generateClientExamples(document, docsDir);

    console.log('✅ OpenAPI specification generated successfully!');
    console.log('📁 Files generated:');
    console.log('  - docs/openapi.json');
    console.log('  - docs/openapi.yaml');
    console.log('  - docs/postman-collection.json');
    console.log('  - docs/client-examples/');

    await app.close();
  } catch (error) {
    console.error('❌ Error generating OpenAPI specification:', error);
    process.exit(1);
  }
}

/**
 * Generate Postman collection from OpenAPI spec
 */
async function generatePostmanCollection(openApiDoc, docsDir) {
  const collection = {
    info: {
      name: openApiDoc.info.title,
      description: openApiDoc.info.description,
      version: openApiDoc.info.version,
      schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json'
    },
    auth: {
      type: 'bearer',
      bearer: [
        {
          key: 'token',
          value: '{{accessToken}}',
          type: 'string'
        }
      ]
    },
    variable: [
      {
        key: 'baseUrl',
        value: 'http://localhost:3000/api',
        type: 'string'
      },
      {
        key: 'accessToken',
        value: '',
        type: 'string'
      }
    ],
    item: []
  };

  // Group endpoints by tags
  const groupedPaths = {};
  
  Object.entries(openApiDoc.paths).forEach(([path, methods]) => {
    Object.entries(methods).forEach(([method, operation]) => {
      const tag = operation.tags?.[0] || 'Default';
      if (!groupedPaths[tag]) {
        groupedPaths[tag] = [];
      }
      
      const item = {
        name: operation.summary || `${method.toUpperCase()} ${path}`,
        request: {
          method: method.toUpperCase(),
          header: [
            {
              key: 'Content-Type',
              value: 'application/json',
              type: 'text'
            }
          ],
          url: {
            raw: '{{baseUrl}}' + path,
            host: ['{{baseUrl}}'],
            path: path.split('/').filter(p => p)
          }
        }
      };

      // Add request body if present
      if (operation.requestBody) {
        const schema = operation.requestBody.content?.['application/json']?.schema;
        if (schema?.example) {
          item.request.body = {
            mode: 'raw',
            raw: JSON.stringify(schema.example, null, 2)
          };
        }
      }

      groupedPaths[tag].push(item);
    });
  });

  // Convert grouped paths to Postman folders
  Object.entries(groupedPaths).forEach(([tag, items]) => {
    collection.item.push({
      name: tag,
      item: items
    });
  });

  const postmanPath = path.join(docsDir, 'postman-collection.json');
  fs.writeFileSync(postmanPath, JSON.stringify(collection, null, 2));
}

/**
 * Generate client examples for different languages
 */
async function generateClientExamples(openApiDoc, docsDir) {
  const examplesDir = path.join(docsDir, 'client-examples');
  if (!fs.existsSync(examplesDir)) {
    fs.mkdirSync(examplesDir, { recursive: true });
  }

  // Generate TypeScript/JavaScript examples
  const tsExamples = generateTypeScriptExamples(openApiDoc);
  fs.writeFileSync(path.join(examplesDir, 'typescript-client.ts'), tsExamples);

  // Generate Python examples
  const pythonExamples = generatePythonExamples(openApiDoc);
  fs.writeFileSync(path.join(examplesDir, 'python-client.py'), pythonExamples);

  // Generate cURL examples
  const curlExamples = generateCurlExamples(openApiDoc);
  fs.writeFileSync(path.join(examplesDir, 'curl-examples.sh'), curlExamples);
}

function generateTypeScriptExamples(openApiDoc) {
  return `
// TypeScript/JavaScript Client for Student Management API
// Generated from OpenAPI specification

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  message?: string;
}

class StudentManagementClient {
  private baseUrl: string;
  private accessToken: string | null = null;

  constructor(baseUrl: string = 'http://localhost:3000/api') {
    this.baseUrl = baseUrl;
  }

  // Authentication methods
  async login(email: string, password: string): Promise<ApiResponse> {
    const response = await fetch(\`\${this.baseUrl}/auth/login\`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
      credentials: 'include'
    });

    const data = await response.json();
    if (data.success) {
      this.accessToken = data.data.accessToken;
    }
    return data;
  }

  async register(userData: {
    email: string;
    username: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: string;
  }): Promise<ApiResponse> {
    const response = await fetch(\`\${this.baseUrl}/auth/register\`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
      credentials: 'include'
    });

    const data = await response.json();
    if (data.success) {
      this.accessToken = data.data.accessToken;
    }
    return data;
  }

  async refreshToken(): Promise<ApiResponse> {
    const response = await fetch(\`\${this.baseUrl}/auth/refresh\`, {
      method: 'POST',
      credentials: 'include'
    });

    const data = await response.json();
    if (data.success) {
      this.accessToken = data.data.accessToken;
    }
    return data;
  }

  // Student management methods
  async getStudents(params?: {
    page?: number;
    limit?: number;
    search?: string;
    major?: string;
    year?: number;
    minGPA?: number;
    maxGPA?: number;
    isActive?: boolean;
  }): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          queryParams.append(key, value.toString());
        }
      });
    }

    return this.makeAuthenticatedRequest(\`/students?\${queryParams}\`);
  }

  async getStudent(id: string): Promise<ApiResponse> {
    return this.makeAuthenticatedRequest(\`/students/\${id}\`);
  }

  async createStudent(studentData: any): Promise<ApiResponse> {
    return this.makeAuthenticatedRequest('/students', {
      method: 'POST',
      body: JSON.stringify(studentData)
    });
  }

  async updateStudent(id: string, studentData: any): Promise<ApiResponse> {
    return this.makeAuthenticatedRequest(\`/students/\${id}\`, {
      method: 'PUT',
      body: JSON.stringify(studentData)
    });
  }

  async deleteStudent(id: string): Promise<ApiResponse> {
    return this.makeAuthenticatedRequest(\`/students/\${id}\`, {
      method: 'DELETE'
    });
  }

  async getStudentStatistics(): Promise<ApiResponse> {
    return this.makeAuthenticatedRequest('/students/statistics');
  }

  async getHonorStudents(): Promise<ApiResponse> {
    return this.makeAuthenticatedRequest('/students/honor-students');
  }

  // Private helper methods
  private async makeAuthenticatedRequest(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<ApiResponse> {
    const response = await fetch(\`\${this.baseUrl}\${endpoint}\`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
        ...(this.accessToken && { 'Authorization': \`Bearer \${this.accessToken}\` })
      },
      credentials: 'include'
    });

    if (response.status === 401) {
      // Try to refresh token
      const refreshed = await this.refreshToken();
      if (refreshed.success) {
        // Retry original request
        return fetch(\`\${this.baseUrl}\${endpoint}\`, {
          ...options,
          headers: {
            'Content-Type': 'application/json',
            ...options.headers,
            'Authorization': \`Bearer \${this.accessToken}\`
          },
          credentials: 'include'
        }).then(res => res.json());
      }
    }

    return response.json();
  }
}

// Usage example
async function example() {
  const client = new StudentManagementClient();

  // Login
  const loginResult = await client.login('admin@example.com', 'admin123');
  if (loginResult.success) {
    console.log('Logged in successfully');

    // Get students
    const students = await client.getStudents({ page: 1, limit: 10 });
    console.log('Students:', students.data);

    // Create a new student
    const newStudent = await client.createStudent({
      studentId: 'STU001',
      name: 'John Doe',
      email: 'john.doe@example.com',
      phone: '0987654321',
      major: 'Computer Science',
      year: 2,
      gpa: 3.5
    });
    console.log('New student:', newStudent.data);
  }
}

export { StudentManagementClient };
`;
}

function generatePythonExamples(openApiDoc) {
  return `
# Python Client for Student Management API
# Generated from OpenAPI specification

import requests
from typing import Optional, Dict, Any, List
import json

class StudentManagementClient:
    def __init__(self, base_url: str = "http://localhost:3000/api"):
        self.base_url = base_url
        self.access_token: Optional[str] = None
        self.session = requests.Session()

    def login(self, email: str, password: str) -> Dict[str, Any]:
        """Login with email and password"""
        response = self.session.post(
            f"{self.base_url}/auth/login",
            json={"email": email, "password": password}
        )
        data = response.json()
        
        if data.get("success"):
            self.access_token = data["data"]["accessToken"]
            
        return data

    def register(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Register a new user"""
        response = self.session.post(
            f"{self.base_url}/auth/register",
            json=user_data
        )
        data = response.json()
        
        if data.get("success"):
            self.access_token = data["data"]["accessToken"]
            
        return data

    def refresh_token(self) -> Dict[str, Any]:
        """Refresh access token"""
        response = self.session.post(f"{self.base_url}/auth/refresh")
        data = response.json()
        
        if data.get("success"):
            self.access_token = data["data"]["accessToken"]
            
        return data

    def get_students(self, **params) -> Dict[str, Any]:
        """Get students with optional filtering"""
        return self._make_authenticated_request("GET", "/students", params=params)

    def get_student(self, student_id: str) -> Dict[str, Any]:
        """Get student by ID"""
        return self._make_authenticated_request("GET", f"/students/{student_id}")

    def create_student(self, student_data: Dict[str, Any]) -> Dict[str, Any]:
        """Create a new student"""
        return self._make_authenticated_request("POST", "/students", json=student_data)

    def update_student(self, student_id: str, student_data: Dict[str, Any]) -> Dict[str, Any]:
        """Update student information"""
        return self._make_authenticated_request("PUT", f"/students/{student_id}", json=student_data)

    def delete_student(self, student_id: str) -> Dict[str, Any]:
        """Delete a student"""
        return self._make_authenticated_request("DELETE", f"/students/{student_id}")

    def get_student_statistics(self) -> Dict[str, Any]:
        """Get student statistics"""
        return self._make_authenticated_request("GET", "/students/statistics")

    def get_honor_students(self) -> Dict[str, Any]:
        """Get honor roll students"""
        return self._make_authenticated_request("GET", "/students/honor-students")

    def _make_authenticated_request(
        self, 
        method: str, 
        endpoint: str, 
        **kwargs
    ) -> Dict[str, Any]:
        """Make an authenticated request to the API"""
        headers = kwargs.get("headers", {})
        if self.access_token:
            headers["Authorization"] = f"Bearer {self.access_token}"
        
        kwargs["headers"] = headers
        
        response = self.session.request(
            method, 
            f"{self.base_url}{endpoint}", 
            **kwargs
        )
        
        if response.status_code == 401:
            # Try to refresh token
            refresh_result = self.refresh_token()
            if refresh_result.get("success"):
                # Retry original request
                headers["Authorization"] = f"Bearer {self.access_token}"
                kwargs["headers"] = headers
                response = self.session.request(
                    method, 
                    f"{self.base_url}{endpoint}", 
                    **kwargs
                )
        
        return response.json()

# Usage example
def main():
    client = StudentManagementClient()
    
    # Login
    login_result = client.login("admin@example.com", "admin123")
    if login_result.get("success"):
        print("Logged in successfully")
        
        # Get students
        students = client.get_students(page=1, limit=10)
        print("Students:", students.get("data"))
        
        # Create a new student
        new_student = client.create_student({
            "studentId": "STU001",
            "name": "John Doe",
            "email": "john.doe@example.com",
            "phone": "0987654321",
            "major": "Computer Science",
            "year": 2,
            "gpa": 3.5
        })
        print("New student:", new_student.get("data"))

if __name__ == "__main__":
    main()
`;
}

function generateCurlExamples(openApiDoc) {
  return `#!/bin/bash
# cURL Examples for Student Management API
# Generated from OpenAPI specification

BASE_URL="http://localhost:3000/api"
ACCESS_TOKEN=""

# Authentication Examples

# 1. User Login
echo "=== User Login ==="
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \\
  -H "Content-Type: application/json" \\
  -d '{
    "email": "admin@example.com",
    "password": "admin123"
  }' \\
  -c cookies.txt)

echo "$LOGIN_RESPONSE" | jq '.'

# Extract access token
ACCESS_TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.data.accessToken')
echo "Access Token: $ACCESS_TOKEN"

# 2. User Registration
echo "\\n=== User Registration ==="
curl -s -X POST "$BASE_URL/auth/register" \\
  -H "Content-Type: application/json" \\
  -d '{
    "email": "newuser@example.com",
    "username": "newuser",
    "password": "password123",
    "firstName": "New",
    "lastName": "User",
    "role": "student"
  }' | jq '.'

# 3. Get Current User Profile
echo "\\n=== Get Current User Profile ==="
curl -s -X GET "$BASE_URL/auth/me" \\
  -H "Authorization: Bearer $ACCESS_TOKEN" \\
  -b cookies.txt | jq '.'

# Student Management Examples

# 4. Get All Students
echo "\\n=== Get All Students ==="
curl -s -X GET "$BASE_URL/students?page=1&limit=10" \\
  -H "Authorization: Bearer $ACCESS_TOKEN" | jq '.'

# 5. Get Students with Filtering
echo "\\n=== Get Students with Filtering ==="
curl -s -X GET "$BASE_URL/students?major=Computer%20Science&minGPA=3.0" \\
  -H "Authorization: Bearer $ACCESS_TOKEN" | jq '.'

# 6. Get Student by ID
echo "\\n=== Get Student by ID ==="
curl -s -X GET "$BASE_URL/students/STU001" \\
  -H "Authorization: Bearer $ACCESS_TOKEN" | jq '.'

# 7. Create New Student
echo "\\n=== Create New Student ==="
curl -s -X POST "$BASE_URL/students" \\
  -H "Authorization: Bearer $ACCESS_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "studentId": "STU002",
    "name": "Jane Smith",
    "email": "jane.smith@example.com",
    "phone": "0912345678",
    "major": "Software Engineering",
    "year": 3,
    "gpa": 3.8,
    "gender": "female",
    "dateOfBirth": "1999-12-20",
    "address": {
      "street": "456 Oak Avenue",
      "city": "Ho Chi Minh City",
      "state": "Ho Chi Minh",
      "zipCode": "70000",
      "country": "Vietnam"
    }
  }' | jq '.'

# 8. Update Student
echo "\\n=== Update Student ==="
curl -s -X PUT "$BASE_URL/students/STU002" \\
  -H "Authorization: Bearer $ACCESS_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "Jane Smith Updated",
    "gpa": 3.9,
    "year": 4
  }' | jq '.'

# 9. Update Student GPA
echo "\\n=== Update Student GPA ==="
curl -s -X PATCH "$BASE_URL/students/STU002/gpa" \\
  -H "Authorization: Bearer $ACCESS_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "gpa": 3.95
  }' | jq '.'

# 10. Promote Student
echo "\\n=== Promote Student ==="
curl -s -X PATCH "$BASE_URL/students/STU002/promote" \\
  -H "Authorization: Bearer $ACCESS_TOKEN" | jq '.'

# 11. Get Student Statistics (Admin/Teacher only)
echo "\\n=== Get Student Statistics ==="
curl -s -X GET "$BASE_URL/students/statistics" \\
  -H "Authorization: Bearer $ACCESS_TOKEN" | jq '.'

# 12. Get Honor Students
echo "\\n=== Get Honor Students ==="
curl -s -X GET "$BASE_URL/students/honor-students" \\
  -H "Authorization: Bearer $ACCESS_TOKEN" | jq '.'

# 13. Get Students on Probation (Admin/Teacher only)
echo "\\n=== Get Students on Probation ==="
curl -s -X GET "$BASE_URL/students/probation-students" \\
  -H "Authorization: Bearer $ACCESS_TOKEN" | jq '.'

# Health Check Examples

# 14. Health Check
echo "\\n=== Health Check ==="
curl -s -X GET "$BASE_URL/health" | jq '.'

# 15. Readiness Check
echo "\\n=== Readiness Check ==="
curl -s -X GET "$BASE_URL/health/ready" | jq '.'

# 16. Liveness Check
echo "\\n=== Liveness Check ==="
curl -s -X GET "$BASE_URL/health/live" | jq '.'

# Token Management Examples

# 17. Refresh Token
echo "\\n=== Refresh Token ==="
curl -s -X POST "$BASE_URL/auth/refresh" \\
  -b cookies.txt | jq '.'

# 18. Get Active Sessions
echo "\\n=== Get Active Sessions ==="
curl -s -X GET "$BASE_URL/auth/sessions" \\
  -H "Authorization: Bearer $ACCESS_TOKEN" \\
  -b cookies.txt | jq '.'

# 19. Logout
echo "\\n=== Logout ==="
curl -s -X POST "$BASE_URL/auth/logout" \\
  -H "Authorization: Bearer $ACCESS_TOKEN" \\
  -b cookies.txt | jq '.'

# 20. Logout from All Devices
echo "\\n=== Logout from All Devices ==="
curl -s -X POST "$BASE_URL/auth/logout-all" \\
  -H "Authorization: Bearer $ACCESS_TOKEN" \\
  -b cookies.txt | jq '.'

# Error Handling Examples

# 21. Invalid Credentials
echo "\\n=== Invalid Credentials Example ==="
curl -s -X POST "$BASE_URL/auth/login" \\
  -H "Content-Type: application/json" \\
  -d '{
    "email": "invalid@example.com",
    "password": "wrongpassword"
  }' | jq '.'

# 22. Unauthorized Access
echo "\\n=== Unauthorized Access Example ==="
curl -s -X GET "$BASE_URL/students/statistics" | jq '.'

# 23. Not Found
echo "\\n=== Not Found Example ==="
curl -s -X GET "$BASE_URL/students/NONEXISTENT" \\
  -H "Authorization: Bearer $ACCESS_TOKEN" | jq '.'

# 24. Validation Error
echo "\\n=== Validation Error Example ==="
curl -s -X POST "$BASE_URL/students" \\
  -H "Authorization: Bearer $ACCESS_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "studentId": "",
    "name": "",
    "email": "invalid-email",
    "gpa": 5.0
  }' | jq '.'

# Cleanup
rm -f cookies.txt

echo "\\n=== Examples completed ==="
`;
}

// Run the script if called directly
if (require.main === module) {
  generateOpenApiSpec();
}

module.exports = { generateOpenApiSpec };