import { Worker } from 'bullmq';
import { Redis } from 'ioredis';
import runPythonCode from './docker.js';
// --------------------REDIS CONNECTIONS--------------------
const connection = new Redis({ maxRetriesPerRequest: null }); //CONNECTION FOR WORKER
const pub = new Redis(); //CONNECTION FOR PUB-SUB
// ---------------------------------------------------------
// ----------------------------CRATE WORKER----------------------------
const worker = new Worker(
  'tasks',
  async (job) => {
    if (job.name === 'code_to_run') {
      console.log('Running code');

      const output = await runPythonCode(job.data.code);
      console.log(output);
      console.log(typeof output);
      console.log(Buffer.isBuffer(output));
      // --------------------------CODE OUTPUT IS RECEIVED->PUBLISH IT TO REDIS------------------------------------
      await pub.publish(
        'code_output',
        JSON.stringify({
          jobId: job.id,
          to: job.data.to,
          output,
        })
      );
      console.log('Published result');
    }
  },
  { connection }
);
