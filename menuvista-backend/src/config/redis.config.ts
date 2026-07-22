import { RedisOptions } from 'ioredis';

/** Configuration Redis pour BullMQ (queues asynchrones). */
export const redisConfig = (): RedisOptions => ({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379', 10),
});
