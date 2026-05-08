import { Queue } from 'bullmq';
import { Redis } from 'ioredis';

const connection = new Redis();

const queue = new Queue('tasks', { connection });

export async function addJob({ to, code }) {
  await queue.add('code_to_run', {
    to,
    code,
  });
  console.log('Queued');
}
