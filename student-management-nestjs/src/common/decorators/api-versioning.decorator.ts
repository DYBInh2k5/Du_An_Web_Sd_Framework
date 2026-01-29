import { applyDecorators } from '@nestjs/common';
import { ApiHeader, ApiResponse } from '@nestjs/swagger';

/**
 * API versioning decorator for backward compatibility
 */
export function ApiVersion(version: string) {
  return applyDecorators(
    ApiHeader({
      name: 'API-Version',
      description: `API version (default: ${version})`,
      required: false,
      schema: {
        type: 'string',
        example: version,
        enum: ['v1', 'v2'],
      },
    }),
    ApiResponse({
      status: 400,
      description: 'Unsupported API version',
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
                example: 'UNSUPPORTED_VERSION',
              },
              message: {
                type: 'string',
                example: 'API version not supported',
              },
              supportedVersions: {
                type: 'array',
                items: { type: 'string' },
                example: ['v1', 'v2'],
              },
            },
          },
        },
      },
    }),
  );
}

/**
 * Deprecated endpoint decorator
 */
export function ApiDeprecated(deprecatedSince: string, removedIn?: string) {
  const description = removedIn 
    ? `⚠️ **DEPRECATED** since ${deprecatedSince}. Will be removed in ${removedIn}.`
    : `⚠️ **DEPRECATED** since ${deprecatedSince}.`;

  return applyDecorators(
    ApiHeader({
      name: 'X-API-Deprecated',
      description: 'Indicates this endpoint is deprecated',
      required: false,
      schema: {
        type: 'string',
        example: 'true',
      },
    }),
    ApiResponse({
      status: 200,
      description: `${description} Please migrate to the newer version.`,
      headers: {
        'X-API-Deprecated': {
          description: 'Deprecation warning',
          schema: {
            type: 'string',
            example: 'true',
          },
        },
        'X-API-Deprecated-Since': {
          description: 'Version when deprecated',
          schema: {
            type: 'string',
            example: deprecatedSince,
          },
        },
        ...(removedIn && {
          'X-API-Removed-In': {
            description: 'Version when will be removed',
            schema: {
              type: 'string',
              example: removedIn,
            },
          },
        }),
      },
    }),
  );
}