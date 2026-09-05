import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Inject,
  type LoggerService,
} from '@nestjs/common';
import { Request, Response } from 'express';
import * as Sentry from '@sentry/nestjs';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  constructor(
    @Inject('LoggerService') private readonly logger: LoggerService,
  ) {}

  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request & { correlationId?: string }>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    let message = 'Internal server error';
    let errors: any = null;

    if (exception instanceof HttpException) {
      const resPayload: any = exception.getResponse();
      if (typeof resPayload === 'object') {
        message = resPayload.message || exception.message;
        errors = resPayload.errors || null;
      } else {
        message = resPayload;
      }
    } else {
      // Capture non-HTTP exceptions in Sentry
      Sentry.captureException(exception);
      message = exception.message || 'Internal server error';
    }

    const correlationId = request.correlationId || 'unknown';

    if (status >= 500) {
      this.logger.error(
        `Exception occurred: ${message} [${request.method} ${request.url}] (Status: ${status}, CorrID: ${correlationId})`,
        exception.stack || '',
        'GlobalExceptionFilter',
      );
    } else {
      const displayMsg = Array.isArray(message) ? message.join(', ') : message;
      this.logger.warn(
        `HTTP ${status} [${request.method} ${request.url}]: ${displayMsg} (CorrID: ${correlationId})`,
        'GlobalExceptionFilter',
      );
    }

    response.status(status).json({
      success: false,
      timestamp: new Date().toISOString(),
      path: request.url,
      correlationId,
      message: Array.isArray(message) ? message[0] : message,
      errors: Array.isArray(message) ? message : errors,
    });
  }
}
