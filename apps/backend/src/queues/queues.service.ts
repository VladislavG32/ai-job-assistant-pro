import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import IORedis from 'ioredis';

@Injectable()
export class QueuesService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(QueuesService.name);
  private redis?: IORedis;

  async onModuleInit() {
    const enabled = (process.env.BULLMQ_ENABLED || 'false').toLowerCase() === 'true';
    if (!enabled) {
      this.logger.log('BullMQ disabled (BULLMQ_ENABLED=false). Running in sync/mock mode.');
      return;
    }

    try {
      this.redis = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379');
      await this.redis.ping();
      this.logger.log('Redis connected (queue infra ready)');
      // TODO: register BullMQ queues/workers
    } catch (error) {
      this.logger.error('Redis connection failed. Continuing without queues.', error as any);
    }
  }

  async onModuleDestroy() {
    if (this.redis) await this.redis.quit();
  }

  async enqueue(name: string, payload: unknown) {
    // TODO: BullMQ add job
    return {
      queued: false,
      mode: 'mock',
      name,
      payload,
      message: 'Queue stub. Включи BullMQ workers для продакшн-потоков.',
    };
  }
}
