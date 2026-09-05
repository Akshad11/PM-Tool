import {
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class CacheService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(CacheService.name);
  private redisClient: Redis | null = null;
  private isRedisConnected = false;
  private inMemoryCache = new Map<
    string,
    { value: string; expiresAt?: number }
  >();

  constructor(private readonly config: ConfigService) {}

  onModuleInit() {
    const host = this.config.get<string>('redis.host', '127.0.0.1');
    const port = this.config.get<number>('redis.port', 6379);
    const password = this.config.get<string>('redis.password');
    const db = this.config.get<number>('redis.db', 0);

    try {
      this.redisClient = new Redis({
        host,
        port,
        password,
        db,
        lazyConnect: true,
        maxRetriesPerRequest: 1,
        enableOfflineQueue: false,
        retryStrategy: () => null,
      });

      this.redisClient.on('connect', () => {
        this.isRedisConnected = true;
        this.logger.log('Connected to Redis server.');
      });

      this.redisClient.on('error', (err) => {
        if (this.isRedisConnected) {
          this.logger.warn(
            `Redis connection error: ${err.message}. Operating with in-memory fallback cache.`,
          );
        }
        this.isRedisConnected = false;
      });

      this.redisClient
        .connect()
        .then(() => {
          this.isRedisConnected = true;
        })
        .catch((err) => {
          this.logger.warn(
            `Redis client unavailable (${err.message}). Operating with in-memory fallback cache.`,
          );
          this.isRedisConnected = false;
        });
    } catch (err: any) {
      this.logger.warn(
        `Failed to initialize Redis client (${err.message}). Operating with in-memory fallback cache.`,
      );
      this.isRedisConnected = false;
    }
  }

  async onModuleDestroy() {
    if (this.redisClient && this.isRedisConnected) {
      await this.redisClient.quit().catch(() => {});
    }
  }

  async get<T>(key: string): Promise<T | null> {
    if (this.isRedisConnected && this.redisClient) {
      try {
        const value = await this.redisClient.get(key);
        if (!value) return null;
        return this.parseValue<T>(value);
      } catch (_) {
        this.isRedisConnected = false;
      }
    }

    // In-memory fallback
    const entry = this.inMemoryCache.get(key);
    if (!entry) return null;
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.inMemoryCache.delete(key);
      return null;
    }
    return this.parseValue<T>(entry.value);
  }

  async set(key: string, value: any, ttlSeconds?: number): Promise<void> {
    const stringValue =
      typeof value === 'object' ? JSON.stringify(value) : String(value);

    if (this.isRedisConnected && this.redisClient) {
      try {
        if (ttlSeconds) {
          await this.redisClient.set(key, stringValue, 'EX', ttlSeconds);
        } else {
          await this.redisClient.set(key, stringValue);
        }
        return;
      } catch (_) {
        this.isRedisConnected = false;
      }
    }

    // In-memory fallback
    const expiresAt = ttlSeconds ? Date.now() + ttlSeconds * 1000 : undefined;
    this.inMemoryCache.set(key, { value: stringValue, expiresAt });
  }

  async del(key: string): Promise<void> {
    if (this.isRedisConnected && this.redisClient) {
      try {
        await this.redisClient.del(key);
      } catch (_) {
        this.isRedisConnected = false;
      }
    }
    this.inMemoryCache.delete(key);
  }

  async exists(key: string): Promise<boolean> {
    const val = await this.get(key);
    return val !== null;
  }

  async flushDb(): Promise<void> {
    if (this.isRedisConnected && this.redisClient) {
      try {
        await this.redisClient.flushdb();
      } catch (_) {
        this.isRedisConnected = false;
      }
    }
    this.inMemoryCache.clear();
  }

  async getKeysByPattern(pattern: string): Promise<string[]> {
    if (this.isRedisConnected && this.redisClient) {
      try {
        return await this.redisClient.keys(pattern);
      } catch (_) {
        this.isRedisConnected = false;
      }
    }
    const regex = new RegExp('^' + pattern.replace(/\*/g, '.*') + '$');
    return Array.from(this.inMemoryCache.keys()).filter((key) =>
      regex.test(key),
    );
  }

  async invalidatePattern(pattern: string): Promise<void> {
    const keys = await this.getKeysByPattern(pattern);
    for (const key of keys) {
      await this.del(key);
    }
  }

  private parseValue<T>(value: string): T {
    try {
      return JSON.parse(value) as T;
    } catch {
      return value as unknown as T;
    }
  }
}
