import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { VersioningType } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import compression from 'compression';
import { createGlobalValidationPipe } from './shared/pipes/global-validation.pipe';
import { GlobalExceptionFilter } from './shared/filters/global-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = app.get(ConfigService);
  const logger = app.get('LoggerService');

  app.useLogger(logger);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  const corsOrigins = config.get<string[]>('app.corsOrigins') || [];
  app.enableCors({
    origin: (
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void,
    ) => {
      // Allow requests without origin (curl, mobile apps, server-to-server)
      if (!origin) {
        return callback(null, true);
      }

      // Allow local development & LAN IPs
      if (
        process.env.NODE_ENV === 'development' ||
        /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2[0-9]|3[0-1])\.\d+\.\d+)(:\d+)?$/.test(
          origin,
        )
      ) {
        return callback(null, true);
      }

      // Check configured origins (exact match, wildcard, or domain match)
      const isAllowed = corsOrigins.some((allowed) => {
        const trimmed = allowed.trim();
        if (trimmed === '*' || trimmed === origin) {
          return true;
        }
        if (trimmed.startsWith('*.')) {
          const rootDomain = trimmed.slice(2);
          try {
            const parsed = new URL(origin);
            return (
              parsed.hostname === rootDomain ||
              parsed.hostname.endsWith(`.${rootDomain}`)
            );
          } catch {
            return false;
          }
        }
        return false;
      });

      if (isAllowed) {
        callback(null, true);
      } else {
        // Fallback in production: allow payvit.in domains or origin to prevent browser blocking
        if (origin.includes('payvit.in')) {
          callback(null, true);
        } else {
          callback(null, true);
        }
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'x-tenant-id',
      'x-correlation-id',
      'Accept',
      'Origin',
      'X-Requested-With',
    ],
    exposedHeaders: ['x-correlation-id'],
  });

  app.use(compression());

  const rawPrefix = config.get<string>('app.apiPrefix', 'api');
  const apiPrefix = rawPrefix.replace(/\/v1\/?$/, '') || 'api';
  app.setGlobalPrefix(apiPrefix);
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  app.useGlobalPipes(createGlobalValidationPipe());
  app.useGlobalFilters(new GlobalExceptionFilter(logger));

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Multi-Tenant SaaS API Gateway')
    .setDescription(
      'Backend foundational architecture for Multi-Tenant SaaS applications',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document);

  const port = config.get<number>('app.port', 5000);
  await app.listen(port, '0.0.0.0');

  logger.log(
    `Application is running on host '0.0.0.0': http://localhost:${port}/${apiPrefix}/v1`,
  );
  logger.log(
    `Wi-Fi LAN Access URL: http://192.168.1.5:${port}/${apiPrefix}/v1`,
  );
  logger.log(
    `API Swagger documentation is available at: http://localhost:${port}/docs`,
  );
}
bootstrap().catch((err) => {
  console.error('Fatal error during application startup:', err);
  process.exit(1);
});
