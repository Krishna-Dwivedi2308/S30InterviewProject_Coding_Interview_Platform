# Code Interview Platform

> This project is currently under active development.  
> Some parts of the codebase still require refactoring to improve maintainability, scalability, and overall architecture.  
> You may notice a few hardcoded values and incomplete features while development is in progress.

# System Architecture

```txt
┌──────────────────────────────────────────────────────────────────────────────┐
│                                FRONTEND (React)                              │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Home.jsx                                                                    │
│   ├── Create Meeting                                                         │
│   └── Join Meeting                                                           │
│                                                                              │
│  Meet.jsx                                                                    │
│   ├── WebRTC Video Calling                                                   │
│   ├── Real-Time Code Collaboration                                           │
│   ├── Problem Synchronization                                                │
│   ├── Socket.IO Event Handling                                               │
│   ├── Code Execution Requests                                                │
│   └── Live Output Console                                                    │
│                                                                              │
└───────────────────────────────┬──────────────────────────────────────────────┘
                                │
                                │ REST APIs + Socket.IO
                                ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                         EXPRESS + SOCKET.IO SERVER                           │
│                                 (index.js)                                   │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  REST API Layer                                                              │
│   ├── Create Meeting                                                         │
│   └── Validate Meeting                                                       │
│                                                                              │
│  Socket.IO Layer                                                             │
│   ├── Room Management                                                        │
│   ├── WebRTC Signaling                                                       │
│   ├── Code Synchronization                                                   │
│   ├── Problem Synchronization                                                │
│   ├── Peer Join/Leave Handling                                               │
│   └── Execution Result Delivery                                              │
│                                                                              │
└───────────────┬───────────────────────┬──────────────────────────────────────┘
                │                       │
                │                       │
                ▼                       ▼
┌─────────────────────────┐   ┌──────────────────────────────────────────────┐
│      REDIS / VALKEY     │   │                BULLMQ QUEUE                  │
├─────────────────────────┤   ├──────────────────────────────────────────────┤
│                         │   │                                              │
│  Meeting Registry       │   │  Queue: tasks                                │
│  Room State             │   │                                              │
│  Socket Mapping         │   │  Job Payload:                                │
│  Pub/Sub Messaging      │   │   ├── meetingId                              │
│                         │   │   └── python code                            │
│                         │   │                                              │
└──────────────┬──────────┘   └──────────────────┬───────────────────────────┘
               │                                 │
               │ Pub/Sub                         │ Queue Consumer
               ▼                                 ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                              WORKER PROCESS                                  │
│                               (worker.js)                                    │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Responsibilities                                                            │
│   ├── Consume queued jobs                                                    │
│   ├── Execute Python code                                                    │
│   ├── Capture stdout/stderr                                                  │
│   ├── Publish results to Redis                                               │
│   └── Isolate heavy workloads from main server                               │
│                                                                              │
└───────────────────────────────┬──────────────────────────────────────────────┘
                                │
                                ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                          DOCKER SANDBOX LAYER                                │
│                               (docker.js)                                    │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Python Container                                                            │
│   ├── python:3.11                                                            │
│   ├── Temporary isolated file execution                                      │
│   ├── No network access                                                      │
│   ├── CPU restrictions                                                       │
│   ├── Memory restrictions                                                    │
│   ├── Auto container cleanup                                                 │
│   └── Secure execution environment                                           │
│                                                                              │
└───────────────────────────────┬──────────────────────────────────────────────┘
                                │
                                │ Execution Output
                                ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                           REDIS PUB/SUB CHANNEL                              │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Channel: code_output                                                        │
│                                                                              │
│  Published Payload                                                           │
│   ├── meetingId                                                              │
│   ├── jobId                                                                  │
│   └── execution output                                                       │
│                                                                              │
└───────────────────────────────┬──────────────────────────────────────────────┘
                                │
                                ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                             SUBSCRIBER LAYER                                 │
│                             (subscriber.js)                                  │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Responsibilities                                                            │
│   ├── Listen to Redis Pub/Sub                                                │
│   ├── Receive execution results                                              │
│   └── Forward results through Socket.IO                                      │
│                                                                              │
└───────────────────────────────┬──────────────────────────────────────────────┘
                                │
                                │ Socket.IO
                                ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                               FRONTEND CLIENT                                │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Real-Time Features                                                          │
│   ├── Live collaborative coding                                              │
│   ├── Shared interview questions                                             │
│   ├── WebRTC video communication                                             │
│   ├── Live code execution output                                             │
│   └── Peer-to-peer communication                                             │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘




```

---

# Project Structure

```txt
Code-Interview-Platform/
│
├── client/
│   └── src/
│       │
│       ├── components/
│       │   └── Reusable UI components used across the application
│       │
│       ├── pages/
│       │   │
│       │   ├── Home.jsx
│       │   │   └── Landing page containing:
│       │   │       - Create Meeting section
│       │   │       - Join Meeting section
│       │   │
│       │   └── Meet.jsx
│       │       └── Main collaborative meeting page where:
│       │           - Video communication takes place
│       │           - Real-time code collaboration happens
│       │           - Problem synchronization is handled
│       │
│       ├── services/
│       │   │
│       │   └── api.js
│       │       └── Axios client configuration and REST API handlers
│       │
│       ├── utils/
│       │   │
│       │   ├── joinMeeting.js
│       │   │   └── Validates meeting ID and redirects user to meeting page
│       │   │
│       │   └── manageMeetingsLocally.js
│       │       └── Handles storing and retrieving meeting data
│       │           from browser localStorage
│       │
│       ├── index.css
│       │   └── Global styles for the application
│       │
│       ├── index.jsx
│       │   └── Frontend application entry point
│       │
│       └── App.jsx
│           └── Main application component containing:
│               - Route definitions
│               - React Router configuration
│               - Global app structure
│
├── server/
│   │
│   ├── docker-compose.yml
│   │   └── Docker Compose configuration for Valkey.
│   │
│   ├── docker.js
│   │   └── Handles isolated Python code execution inside Docker containers
│   │
│   ├── index.js
│   │   └── Main backend server entry point
│   │
│   ├── package.json
│   │   └── Backend dependencies and scripts
│   │
│   ├── producer.js
│   │   └── BullMQ producer responsible for queueing code execution jobs
│   │
│   ├── redis-client.js
│   │   └── Redis/Valkey client configuration
│   │
│   ├── socket.js
│   │   └── Socket.IO initialization and configuration
│   │
│   ├── subscriber.js
│   │   └── Redis Pub/Sub subscriber for execution results
│   │
│   └── worker.js
│       └── Background worker that processes queued code execution jobs
│
└── README.md

```

# Frontend Component: Meet.jsx — Real-Time Collaboration Engine

# Responsibilities

```txt
Meet.jsx
   │
   ├── WebRTC Connection Management
   ├── Socket.IO Event Handling
   ├── Media Stream Management
   ├── Real-Time Collaboration
   ├── Distributed Code Execution
   ├── Live Output Rendering
   └── Peer State Management
```

---

# Component Architecture

```txt
Meet.jsx
│
├── State Management
│   ├── code
│   ├── problem
│   └── output
│
├── Refs
│   ├── localVideo
│   ├── remoteVideo
│   ├── RTCPeerConnection
│   ├── ICE Queue
│   ├── Media Stream
│   └── Debounce Timers
│
├── WebRTC Layer
│   ├── Offer Creation
│   ├── Answer Handling
│   ├── ICE Candidate Exchange
│   └── Peer Connection Reset
│
├── Socket.IO Layer
│   ├── Room Joining
│   ├── Signaling
│   ├── Code Synchronization
│   ├── Problem Synchronization
│   └── Execution Output Events
│
└── UI Layer
    ├── Problem Editor
    ├── Code Editor
    ├── Output Console
    └── Video Interface
```

---

# Core Features

# 1. Socket.IO Client Initialization

The frontend establishes a persistent Socket.IO connection:

```js
const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000');
```

This enables:

- real-time event communication
- signaling exchange
- collaborative synchronization

---

# 2. Meeting Initialization

When the component loads:

1. User media is initialized
2. Socket events are registered
3. User joins the collaboration room

```txt
Component Mount
      │
      ▼
Initialize Media
      │
      ▼
Register Socket Events
      │
      ▼
Join Meeting Room
```

---

# 3. Media Stream Acquisition

The application requests:

- camera access
- microphone access

using:

```js
navigator.mediaDevices.getUserMedia();
```

The media stream is:

- stored in refs
- attached to local video
- injected into WebRTC peer connection

---

# 4. WebRTC Peer Connection

The component creates a peer connection using:

```js
new RTCPeerConnection();
```

with Google's public STUN server:

```txt
stun:stun.l.google.com:19302
```

Responsibilities:

- SDP negotiation
- media transmission
- ICE candidate generation
- NAT traversal

---

# 5. WebRTC Signaling Architecture

Socket.IO is used as the signaling layer.

---

# Signaling Flow

```txt
User B joins room
       │
       ▼
Server emits peer-joined
       │
       ▼
User A sends handshake
       │
       ▼
User B creates WebRTC offer
       │
       ▼
Offer sent through Socket.IO
       │
       ▼
User A creates answer
       │
       ▼
Answer returned
       │
       ▼
ICE candidates exchanged
       │
       ▼
Direct peer connection established
```

---

# 6. ICE Candidate Management

The component includes ICE candidate buffering.

If ICE candidates arrive before remote description exists:

```js
iceQueue.current.push(candidate);
```

they are temporarily stored and later flushed.

This prevents signaling race conditions.

---

# 7. Real-Time Code Synchronization

The editor synchronizes code between peers in real time.

Flow:

```txt
User types code
      │
      ▼
Debounced Socket.IO event
      │
      ▼
Backend relay
      │
      ▼
Remote editor updates
```

The implementation uses debouncing:

```js
setTimeout(..., 100)
```

to reduce unnecessary socket traffic.

---

# 8. Problem Statement Synchronization

The interview problem editor behaves similarly to code synchronization.

Both users always see synchronized problem statements.

---

# 9. Distributed Code Execution

When the user clicks:

```txt
Run Code
```

the frontend emits:

```js
socket.emit('runCode', { meetingId, code });
```

The backend then:

1. Queues the execution job
2. Worker processes the job
3. Docker container executes code
4. Output is streamed back

---

# 10. Live Output Streaming

Execution results are received through:

```js
socket.on('code_output');
```

and rendered inside the output console.

This creates a near real-time execution experience.

---

# 11. Peer Recovery Logic

If a peer disconnects:

```js
socket.on('peer-left');
```

the application:

- closes current peer connection
- recreates peer connection
- prepares for reconnection

---

# 12. Cleanup Lifecycle

On component unmount:

- socket listeners are removed
- peer connection is closed
- media tracks are stopped
- memory references are cleared

This prevents:

- memory leaks
- zombie media streams
- duplicate listeners

---

# UI Architecture

# Problem Section

```txt
Shared interview problem editor
```

Features:

- synchronized editing
- real-time updates

---

# Code Workspace

```txt
Collaborative code editor
```

Features:

- live synchronization
- distributed execution
- shared editing

---

# Output Console

```txt
Execution result renderer
```

Features:

- live execution output
- stdout rendering
- error rendering

---

# Video Interface

```txt
WebRTC peer-to-peer communication
```

Features:

- local video preview
- remote participant stream
- real-time media communication

---

# Event Architecture

# Incoming Socket Events

| Event                | Purpose                  |
| -------------------- | ------------------------ |
| `peer-joined`        | Peer discovery           |
| `complete_handshake` | Start WebRTC negotiation |
| `signal`             | SDP/ICE exchange         |
| `peer-left`          | Handle disconnect        |
| `code`               | Sync editor              |
| `problem`            | Sync problem             |
| `code_output`        | Receive execution output |

---

# Outgoing Socket Events

| Event                | Purpose                 |
| -------------------- | ----------------------- |
| `join`               | Join collaboration room |
| `complete_handshake` | Notify peer             |
| `signal`             | Send SDP/ICE            |
| `code`               | Sync editor             |
| `problem`            | Sync problem            |
| `runCode`            | Trigger execution       |

---

# Backend — Documentation

## Project Overview

The architecture combines:

- Express.js
- Socket.IO
- Redis / Valkey
- BullMQ
- Docker
- Worker-based distributed execution

---

# Tech Stack

| Technology            | Purpose                                |
| --------------------- | -------------------------------------- |
| Node.js               | Backend runtime                        |
| Express.js            | REST API server                        |
| Socket.IO             | Real-time communication                |
| Redis / Valkey        | Shared state + Pub/Sub                 |
| BullMQ                | Job queue system                       |
| Docker                | Secure sandboxed code execution        |
| Dockerode             | Docker SDK for Node.js                 |
| UUID                  | Temporary file generation              |
| Python 3.11 Container | Runtime environment for code execution |

---

# Backend File Documentation

# 1. `index.js`

## Purpose

Main backend entry point.

Responsible for:

- Starting Express server
- Initializing Socket.IO
- Handling room management
- Managing WebRTC signaling
- Handling collaborative events
- Sending code execution jobs to queue
- Exposing REST APIs

---

## Major Features

### Room Management

Users can:

- Join rooms
- Validate meetings
- Synchronize participants

Redis stores active meetings and room members.

---

### WebRTC Signaling

Handles:

- Handshake completion
- Signal exchange
- Peer discovery

This allows browsers to establish direct P2P media connections.

---

### Real-Time Collaboration

Supports:

- Live code synchronization
- Shared problem synchronization

Events are broadcasted instantly to peers.

---

### Distributed Code Execution

When a user runs code:

```js
socket.on('runCode');
```

The server:

1. Pushes the job to BullMQ
2. Worker picks it up
3. Docker container executes code
4. Output is published back
5. Output is emitted to room users

---

# 2. `socket.js`

## Purpose

Initializes and exports Socket.IO instance.

---

## Features

### `initIO(server)`

Creates Socket.IO server attached to HTTP server.

### `getIO()`

Provides global access to the Socket.IO instance.

---

# 3. `redis-client.js`

## Purpose

Creates reusable Redis client.

---

## Usage

Used for:

- Room storage
- Meeting validation
- Shared room state

---

## Redis Data Structures Used

### Set

```txt
meetings
```

Stores all active meeting IDs.

---

### Hash

```txt
roomId -> { emailId : socketId }
```

Stores room participants.

---

# 4. `producer.js`

## Purpose

Acts as the BullMQ job producer.

---

## Responsibilities

Adds code execution jobs into queue.

---

## Queue Name

```txt
tasks
```

---

## Job Structure

```js
{
  (to, code);
}
```

Where:

- `to` → meeting room
- `code` → Python source code

---

# 5. `subscriber.js`

## Purpose

Handles Redis Pub/Sub subscription.

---

## Workflow

Worker publishes execution results to Redis channel:

```txt
code_output
```

Subscriber listens and forwards output to Socket.IO room.

---

## Why Pub/Sub?

This decouples:

- Workers
- Main server

Allowing:

- Horizontal scaling
- Multiple workers
- Distributed deployments

---

# 6. `worker.js`

## Purpose

Background worker that processes queued jobs.

---

## Responsibilities

### Poll BullMQ Queue

Consumes jobs from:

```txt
tasks
```

---

### Execute Code

Calls:

```js
runPythonCode();
```

from `docker.js`.

---

### Publish Results

Publishes output back through Redis Pub/Sub.

---

## Why Workers?

Workers prevent:

- Main thread blocking
- Server lag
- Socket interruption

This architecture is highly scalable.

---

# 7. `docker.js`

## Purpose

Secure isolated Python execution engine.

This is the most important infrastructure component.

---

# Execution Flow

## Step 1 — Create Temporary File

```js
/tmp/code/<uuid>.py
```

---

## Step 2 — Create Docker Container

Uses:

```txt
python:3.11
```

---

## Step 3 — Mount Code Directory

```js
Binds: [`${TMP_DIR}:/code`];
```

---

## Step 4 — Execute Code

```bash
python /code/<id>.py
```

---

## Step 5 — Capture Logs

Separates:

- stdout
- stderr

using:

```js
demuxStream();
```

---

## Step 6 — Return Output

Returns either:

- execution output
- runtime errors

---

# Security Features

## Network Isolation

```js
NetworkMode: 'none';
```

Container cannot access internet.

---

## Memory Limits

```js
Memory: 256MB
```

Prevents memory abuse.

---

## CPU Limits

```js
CpuQuota: 50000;
```

Restricts CPU consumption.

---

## Auto Cleanup

```js
AutoRemove: true;
```

Container removed automatically.

---

# 8. `docker-compose.yml`

## Purpose

Starts Valkey (Redis-compatible server).

---

## Why Valkey?

Valkey is:

- Open-source Redis fork
- Redis protocol compatible
- High-performance
- Production-ready

---

## Persistence

```yaml
volumes:
  - valkey_data:/data
```

Ensures Redis data survives restart.

---

# API Documentation

# Base URL

```txt
http://localhost:5000
```

---

# Create Meeting

## Endpoint

```http
POST /api/v1/meet/validateMeetingId/:meetingId
```

---

## Description

Creates a new meeting ID.

---

## Success Response

```txt
Meeting created successfully
```

---

## Error Response

```txt
Meeting already exists
```

---

# Check Meeting

## Endpoint

```http
GET /api/v1/meet/checkMeetingIdExists/:meetingId
```

---

## Description

Checks whether meeting exists.

---

# Socket Events Documentation

# Client → Server Events

| Event                | Description                   |
| -------------------- | ----------------------------- |
| `join`               | Join meeting room             |
| `complete_handshake` | WebRTC handshake relay        |
| `signal`             | WebRTC signal relay           |
| `code`               | Synchronize code              |
| `problem`            | Synchronize problem statement |
| `runCode`            | Execute Python code           |

---

# Server → Client Events

| Event                | Description              |
| -------------------- | ------------------------ |
| `peer-joined`        | New participant joined   |
| `peer-left`          | Participant disconnected |
| `signal`             | Incoming WebRTC signal   |
| `complete_handshake` | Handshake completed      |
| `code`               | Updated code             |
| `problem`            | Updated problem          |
| `code_output`        | Execution result         |

---

# Running the Project

# 1. Install Dependencies

```bash
npm install
```

---

# 2. Start Valkey

```bash
docker compose up -d
```

---

# 3. Start Main Server

```bash
node index.js
```

or

```bash
npm start
```

---

# 4. Start Worker

In another terminal:

```bash
npm run worker
```

---
