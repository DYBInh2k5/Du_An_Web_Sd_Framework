import { applyDecorators } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';

export function ApiSuccessResponse(description: string, type?: any) {
  return applyDecorators(
    ApiResponse({
      status: 200,
      description,
      type,
      schema: {
        properties: {
          success: {
            type: 'boolean',
            example: true,
          },
          data: type ? { $ref: `#/components/schemas/${type.name}` } : { type: 'object' },
          message: {
            type: 'string',
            example: 'Operation successful',
          },
        },
      },
    }),
  );
}

export function ApiCreatedResponse(description: string, type?: any) {
  return applyDecorators(
    ApiResponse({
      status: 201,
      description,
      type,
      schema: {
        properties: {
          success: {
            type: 'boolean',
            example: true,
          },
          data: type ? { $ref: `#/components/schemas/${type.name}` } : { type: 'object' },
          message: {
            type: 'string',
            example: 'Resource created successfully',
          },
        },
      },
    }),
  );
}

export function ApiErrorResponses() {
  return applyDecorators(
    ApiResponse({
      status: 400,
      description: 'Bad Request - Validation Error',
      schema: {
        properties: {
          success: {
            type: 'boolean',
            example: false,
          },
          error: {
            type: 'object',
            properties: {
              code: {
                type: 'string',
                example: 'VALIDATION_ERROR',
              },
              message: {
                type: 'string',
                example: 'Validation failed',
              },
              details: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    field: { type: 'string' },
                    value: { type: 'string' },
                    constraints: { type: 'object' },
                  },
                },
              },
              timestamp: {
                type: 'string',
                example: '2023-01-01T00:00:00.000Z',
              },
              path: {
                type: 'string',
                example: '/api/students',
              },
            },
          },
        },
      },
    }),
    ApiResponse({
      status: 401,
      description: 'Unauthorized - Invalid or missing authentication',
      schema: {
        properties: {
          success: {
            type: 'boolean',
            example: false,
          },
          error: {
            type: 'object',
            properties: {
              code: {
                type: 'string',
                example: 'UNAUTHORIZED',
              },
              message: {
                type: 'string',
                example: 'Invalid credentials',
              },
              timestamp: {
                type: 'string',
                example: '2023-01-01T00:00:00.000Z',
              },
            },
          },
        },
      },
    }),
    ApiResponse({
      status: 403,
      description: 'Forbidden - Insufficient permissions',
      schema: {
        properties: {
          success: {
            type: 'boolean',
            example: false,
          },
          error: {
            type: 'object',
            properties: {
              code: {
                type: 'string',
                example: 'FORBIDDEN',
              },
              message: {
                type: 'string',
                example: 'Insufficient permissions',
              },
            },
          },
        },
      },
    }),
    ApiResponse({
      status: 404,
      description: 'Not Found - Resource not found',
      schema: {
        properties: {
          success: {
            type: 'boolean',
            example: false,
          },
          error: {
            type: 'object',
            properties: {
              code: {
                type: 'string',
                example: 'NOT_FOUND',
              },
              message: {
                type: 'string',
                example: 'Resource not found',
              },
            },
          },
        },
      },
    }),
    ApiResponse({
      status: 500,
      description: 'Internal Server Error',
      schema: {
        properties: {
          success: {
            type: 'boolean',
            example: false,
          },
          error: {
            type: 'object',
            properties: {
              code: {
                type: 'string',
                example: 'INTERNAL_ERROR',
              },
              message: {
                type: 'string',
                example: 'Internal server error',
              },
              requestId: {
                type: 'string',
                example: 'req_1234567890_abc123',
              },
            },
          },
        },
      },
    }),
  );
}