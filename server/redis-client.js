// create a redis client using ioredis
import Redis from 'ioredis';
export const redis = new Redis({ host: 'localhost', port: 6379 });
