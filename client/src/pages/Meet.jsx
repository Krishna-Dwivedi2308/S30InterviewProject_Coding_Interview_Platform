import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router';
import { io } from 'socket.io-client';

const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000');

const Meet = () => {
  const localVideo = useRef(null);
  const remoteVideo = useRef(null);
  const pc = useRef(null);
  const iceQueue = useRef([]);
  const remoteSocketId = useRef(null);
  const streamRef = useRef(null);
  const codeTimerRef = useRef(null);
  const problemTimerRef = useRef(null);
  const [problem, setProblem] = useState('');
  const [code, setCode] = useState('');
  const [output, setOutput] = useState('');
  const { meetingId, email } = useParams();

  useEffect(() => {
    if (!meetingId || !email) return;

    const setup = async () => {
      await init();
      socket.emit('join', { emailId: email, roomId: meetingId });
      registerSocketEvents();
    };

    if (socket.connected) {
      setup();
    } else {
      socket.on('connect', setup);
    }

    return cleanup;
  }, [meetingId, email]);

  const synccode = (e) => {
    const value = e.target.value;
    setCode(value);
    clearTimeout(codeTimerRef.current);
    codeTimerRef.current = setTimeout(() => {
      console.log(code);

      socket.emit('code', { value, to: remoteSocketId.current });
    }, 100);
  };
  const syncProblem = (e) => {
    const value = e.target.value;
    setProblem(value);
    clearTimeout(problemTimerRef.current);
    problemTimerRef.current = setTimeout(() => {
      console.log(code);

      socket.emit('problem', { value, to: remoteSocketId.current });
    }, 100);
  };

  const init = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });

    streamRef.current = stream;
    localVideo.current.srcObject = stream;
    createPeerConnection(stream);
  };

  const registerSocketEvents = () => {
    // User A: receives this when User B joins
    socket.on('peer-joined', ({ socketId }) => {
      remoteSocketId.current = socketId;
      console.log('Peer joined, sending handshake to:', socketId);
      socket.emit('complete_handshake', { to: socketId });
    });

    // User B: receives this after User A sends handshake
    // Now both sides know each other — User B creates the offer
    socket.on('complete_handshake', async ({ from }) => {
      remoteSocketId.current = from;
      console.log(' handshake received');
      console.log('pc.current before wait:', pc.current);
      await waitForPeerConnection();
      console.log('pc.current after wait:', pc.current);
      await createOffer();
    });

    socket.on('signal', async ({ from, data }) => {
      remoteSocketId.current = from;

      switch (data.type) {
        case 'offer':
          await handleOffer(data.offer);
          break;
        case 'answer':
          await pc.current.setRemoteDescription(data.answer);
          break;
        case 'ice-candidate':
          await handleIncomingIce(data.candidate);
          break;
        default:
          break;
      }
    });

    socket.on('peer-left', () => {
      console.log('Peer left');
      resetPeer();
    });
    socket.on('problem', ({ data }) => {
      setProblem(data);
    });
    socket.on('code', ({ data }) => {
      setCode(data);
    });
    socket.on('code_output', ({ output }) => {
      console.log(output);
      setOutput(output);
    });
  };
  const waitForPeerConnection = () => {
    return new Promise((resolve) => {
      console.log(' waitForPeerConnection called, pc.current:', pc.current);
      if (pc.current && pc.current.signalingState !== 'closed') return resolve();

      const interval = setInterval(() => {
        console.log(' polling pc.current:', pc.current);
        if (pc.current && pc.current.signalingState !== 'closed') {
          clearInterval(interval);
          resolve();
        }
      }, 100);
    });
  };

  const createPeerConnection = (stream) => {
    pc.current = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
    });

    stream.getTracks().forEach((track) => {
      pc.current.addTrack(track, stream);
    });

    pc.current.ontrack = (event) => {
      remoteVideo.current.srcObject = event.streams[0];
    };

    pc.current.onicecandidate = (event) => {
      if (event.candidate && remoteSocketId.current) {
        socket.emit('signal', {
          to: remoteSocketId.current,
          data: { type: 'ice-candidate', candidate: event.candidate },
        });
      }
    };

    pc.current.onconnectionstatechange = () => {
      console.log('Connection state:', pc.current.connectionState);
    };
  };

  const createOffer = async () => {
    const offer = await pc.current.createOffer();
    await pc.current.setLocalDescription(offer);

    socket.emit('signal', {
      to: remoteSocketId.current,
      data: { type: 'offer', offer },
    });
  };

  const handleOffer = async (offer) => {
    await pc.current.setRemoteDescription(offer);

    const answer = await pc.current.createAnswer();
    await pc.current.setLocalDescription(answer);

    socket.emit('signal', {
      to: remoteSocketId.current,
      data: { type: 'answer', answer },
    });

    // Flush any ICE candidates that arrived before remote description was set
    iceQueue.current.forEach((c) => pc.current.addIceCandidate(c));
    iceQueue.current = [];
  };

  const handleIncomingIce = async (candidate) => {
    if (pc.current.remoteDescription) {
      await pc.current.addIceCandidate(candidate);
    } else {
      iceQueue.current.push(candidate);
    }
  };

  const resetPeer = () => {
    if (pc.current) pc.current.close();
    createPeerConnection(streamRef.current);
  };

  const cleanup = () => {
    socket.off('connect');
    socket.off('peer-joined');
    socket.off('complete_handshake');
    socket.off('signal');
    socket.off('peer-left');
    remoteSocketId.current = null;
    if (pc.current) {
      pc.current.close();
      pc.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };
  const sendCodetoBackend = () => {
    socket.emit('runCode', { meetingId, code });
  };
  return (
    <div className="interview-room">
      {/* Problem Section */}
      <div className="interview-card">
        <div className="interview-card-header">
          <div>
            <p className="card-kicker">Problem</p>
            <h2>Interview Question</h2>
          </div>

          <button className="primary-action">Save</button>
        </div>

        <textarea
          name="problem"
          placeholder="Write the interview problem here..."
          className="interview-textarea"
          value={problem}
          onChange={syncProblem}
        />
      </div>

      {/* Code + Output */}
      <div className="interview-card code-card">
        <div className="interview-card-header">
          <div>
            <p className="card-kicker">Editor</p>
            <h2>Code Workspace</h2>
          </div>

          <button className="primary-action" onClick={sendCodetoBackend}>
            Run Code
          </button>
        </div>

        <textarea
          name="code"
          placeholder="// Write your code here..."
          className="code-editor"
          value={code}
          onChange={synccode}
        />

        {/* Output */}
        <div className="output-wrapper">
          <div className="output-header">
            <span>Output Console</span>
          </div>

          <div className="output-console">{output && <pre>{output}</pre>}</div>
        </div>
      </div>

      {/* Video Section */}
      <div className="interview-card video-card">
        <div className="interview-card-header">
          <div>
            <p className="card-kicker">Meeting</p>
            <h2>Video Call</h2>
          </div>
        </div>

        {/* Remote Video */}
        <div className="video-container">
          <video ref={remoteVideo} autoPlay playsInline className="video-player" />

          <div className="video-badge">Interviewer</div>
        </div>

        {/* Local Video */}
        <div className="video-container local-video">
          <video ref={localVideo} autoPlay muted playsInline className="video-player" />

          <div className="video-badge">You</div>
        </div>

        {/* Controls */}
        <div className="video-controls">
          <button className="secondary-action">🎤 Mute</button>

          <button className="secondary-action">📹 Camera</button>

          <button className="primary-action leave-meeting-btn">Leave</button>
        </div>
      </div>
    </div>
  );
};

export default Meet;
