import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { 
  DomainException, 
  ValidationException,
} from '../../shared/exceptions';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let code = 'INTERNAL_ERROR';
    let details: any = undefined;

    // Handle domain exceptions
    if (exception instanceof DomainException) {
      status = exception.statusCode;
      message = exception.message;
      code = exception.code;
      
      if (exception instanceof ValidationException) {
        details = {
          field: exception.field,
          value: exception.value,
        };
      }
    }
    // Handle HTTP exceptions (including validation pipe errors)
    else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      
      if (typeof exceptionResponse === 'object') {
        const responseObj = exceptionResponse as any;
        message = responseObj.message || exception.message;
        details = responseObj.errors || responseObj.details;
        code = this.getErrorCode(status, responseObj);
      } else {
        message = exceptionResponse;
        code = this.getErrorCode(status);
      }
    }
    // Handle unexpected errors
    else if (exception instanceof Error) {
      message = exception.message;
      code = 'APPLICATION_ERROR';
      
      // Log the full error for debugging
      this.logger.error('Unexpected error occurred', {
        error: exception.message,
        stack: exception.stack,
        path: request.url,
        method: request.method,
      });
    }

    // Determine log level based on status
    const logLevel = status >= 500 ? 'error' : status >= 400 ? 'warn' : 'log';
    
    // Log the error with appropriate level
    this.logger[logLevel]({
      message,
      code,
      status,
      path: request.url,
      method: request.method,
      timestamp: new Date().toISOString(),
      userAgent: request.get('User-Agent'),
      ip: request.ip,
      ...(details && { details }),
    });

    // Send structured error response
    const errorResponse = {
      success: false,
      error: {
        code,
        message,
        ...(details && { details }),
        timestamp: new Date().toISOString(),
        path: request.url,
        method: request.method,
        ...(status >= 500 && { 
          requestId: this.generateRequestId(),
          support: 'Please contact support with the request ID if this error persists'
        }),
      },
    };

    response.status(status).json(errorResponse);
  }

  private getErrorCode(status: number, responseObj?: any): string {
    if (responseObj?.code) return responseObj.code;
    
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return 'VALIDATION_ERROR';
      case HttpStatus.UNAUTHORIZED:
        return 'UNAUTHORIZED';
      case HttpStatus.FORBIDDEN:
        return 'FORBIDDEN';
      case HttpStatus.NOT_FOUND:
        return 'NOT_FOUND';
      case HttpStatus.CONFLICT:
        return 'CONFLICT';
      case HttpStatus.UNPROCESSABLE_ENTITY:
        return 'BUSINESS_LOGIC_ERROR';
      case HttpStatus.TOO_MANY_REQUESTS:
        return 'RATE_LIMIT_EXCEEDED';
      case HttpStatus.INTERNAL_SERVER_ERROR:
        return 'INTERNAL_ERROR';
      case HttpStatus.BAD_GATEWAY:
        return 'BAD_GATEWAY';
      case HttpStatus.SERVICE_UNAVAILABLE:
        return 'SERVICE_UNAVAILABLE';
      default:
        return 'HTTP_ERROR';
    }
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
