import Redis from 'ioredis';

const sub = new Redis();

export const startSubscriber = async (io) => {
  await sub.subscribe('code_output');

  console.log('Redis subscriber started');

  sub.on('message', (channel, message) => {
    const data = JSON.parse(message);

    console.log('Received from Redis:', data);

    io.to(data.to).emit('code_output', {
      output: data.output,
    });
  });
};
