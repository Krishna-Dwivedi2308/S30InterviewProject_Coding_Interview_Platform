import express from 'express';
import http from 'http';
import cors from 'cors';

import { redis } from './redis-client.js';
import { addJob } from './producer.js';
import { initIO } from './socket.js';

import { startSubscriber } from './subscriber.js';
const app = express();

app.use(cors());

const server = http.createServer(app);

const io = initIO(server);
await startSubscriber(io);
io.on('connection', (socket) => {
  console.log('New socket connected:', socket.id);

  socket.onAny((event, ...args) => {
    console.log('EVENT RECEIVED:', event, args);
  });

  let currentRoomId = null;
  let currentEmailId = null;

  // JOIN ROOM
  socket.on('join', async ({ emailId, roomId }) => {
    console.log('JOIN REQUEST:', roomId, socket.id, emailId);

    if (!roomId || !emailId) return;

    const exists = await redis.sismember('meetings', roomId);

    if (!exists) {
      console.log('Invalid room:', roomId);

      socket.emit('error', 'Invalid meeting ID');

      return;
    }

    socket.join(roomId);

    await redis.hset(roomId, emailId, socket.id);

    currentRoomId = roomId;
    currentEmailId = emailId;

    const roomMembers = await redis.hgetall(roomId);

    console.log(`Members of room ${roomId}:`, roomMembers);

    socket.to(roomId).emit('peer-joined', {
      socketId: socket.id,
    });
  });

  // HANDSHAKE RELAY
  socket.on('complete_handshake', ({ to }) => {
    if (!to) return;

    console.log('Handshake relay:', socket.id, '→', to);

    socket.to(to).emit('complete_handshake', {
      from: socket.id,
    });
  });

  // SIGNAL RELAY
  socket.on('signal', ({ to, data }) => {
    if (!to || !data) return;

    console.log('Signal relay:', data.type, socket.id, '→', to);

    io.to(to).emit('signal', {
      from: socket.id,
      data,
    });
  });

  // CODE SYNC
  socket.on('code', async ({ value, to }) => {
    io.to(to).emit('code', {
      data: value,
    });
  });

  // PROBLEM SYNC
  socket.on('problem', async ({ value, to }) => {
    io.to(to).emit('problem', {
      data: value,
    });
  });

  // RUN CODE
  socket.on('runCode', async ({ meetingId, code }) => {
    try {
      await addJob({
        to: meetingId,
        code,
      });

      console.log('Job queued');
    } catch (err) {
      console.error(err);

      socket.emit('code_output', {
        output: 'Failed to queue job',
      });
    }
  });

  // DISCONNECT
  socket.on('disconnect', async () => {
    console.log('Disconnected:', socket.id);

    if (!currentRoomId || !currentEmailId) return;

    await redis.hdel(currentRoomId, currentEmailId);

    socket.to(currentRoomId).emit('peer-left', {
      socketId: socket.id,
    });

    const remaining = await redis.hgetall(currentRoomId);

    if (!remaining || Object.keys(remaining).length === 0) {
      console.log('Room deleted:', currentRoomId);

      // await redis.srem("meetings", currentRoomId);
    }

    console.log('Peer left:', socket.id, 'from', currentRoomId);
  });
});

// CREATE MEETING
app.post('/api/v1/meet/validateMeetingId/:meetingId', async (req, res) => {
  const { meetingId } = req.params;

  if (await redis.sismember('meetings', meetingId)) {
    return res.status(400).send('Meeting already exists');
  }

  await redis.sadd('meetings', meetingId);

  return res.status(200).send('Meeting created successfully');
});

// CHECK MEETING
app.get('/api/v1/meet/checkMeetingIdExists/:meetingId', async (req, res) => {
  if (await redis.sismember('meetings', req.params.meetingId)) {
    return res.status(200).send('Meeting exists');
  }

  return res.status(400).send('Meeting does not exist');
});

server.listen(5000, () => {
  console.log('Server running on 5000');
});
