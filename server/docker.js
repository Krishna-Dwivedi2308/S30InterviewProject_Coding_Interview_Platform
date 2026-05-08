import Docker from 'dockerode';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { v4 as uuid } from 'uuid';
import { PassThrough } from 'stream';

const docker = new Docker({
  socketPath: '//./pipe/docker_engine',
});

const TMP_DIR = path.join(os.tmpdir(), 'code');

if (!fs.existsSync(TMP_DIR)) {
  fs.mkdirSync(TMP_DIR, { recursive: true });
}

async function runPythonCode(code) {
  const id = uuid();

  const filePath = path.join(TMP_DIR, `${id}.py`);

  fs.writeFileSync(filePath, code);

  const container = await docker.createContainer({
    Image: 'python:3.11',

    Cmd: ['python', `/code/${id}.py`],

    HostConfig: {
      Binds: [`${TMP_DIR}:/code`],

      AutoRemove: true,

      Memory: 256 * 1024 * 1024,

      CpuQuota: 50000,

      NetworkMode: 'none',
    },
  });

  await container.start();

  const logStream = await container.logs({
    stdout: true,
    stderr: true,
    follow: true,
  });

  const stdoutStream = new PassThrough();
  const stderrStream = new PassThrough();

  let output = '';
  let errorOutput = '';

  stdoutStream.on('data', (chunk) => {
    output += chunk.toString();
  });

  stderrStream.on('data', (chunk) => {
    errorOutput += chunk.toString();
  });

  // demux the buffer output stream - tried appending to string but didn't work
  container.modem.demuxStream(logStream, stdoutStream, stderrStream);

  return new Promise((resolve, reject) => {
    logStream.on('end', () => {
      if (errorOutput) {
        reject(errorOutput.trim());
      } else {
        resolve(output.trim());
      }
    });

    logStream.on('error', (err) => {
      reject(err);
    });
  });
}

export default runPythonCode;
