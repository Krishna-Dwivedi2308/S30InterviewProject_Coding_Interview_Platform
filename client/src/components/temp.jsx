export default function Temp() {
  const localVideo = useRef();
  const remoteVideo = useRef();
  const pc = useRef(null);
  const iceQueue = useRef([]);
  const remoteSocketId = useRef(null);
  const initialized = useRef(false);
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    console.log('init');

    init();
    return () => {
      console.log('cleanup');
      console.log(socket);

      cleanup();
    };
  }, []);
  const init = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });
    localVideo.current.srcObject = stream;
    pc.current = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        // TURN (add later)
        // {
        //   urls: "turn:your-turn-server",
        //   username: "user",
        //   credential: "pass",
        // }
      ],
    });
    // Add tracks
    stream.getTracks().forEach((track) => {
      pc.current.addTrack(track, stream);
    });
    // Remote stream
    pc.current.ontrack = (event) => {
      remoteVideo.current.srcObject = event.streams[0];
    };
    // ICE candidate
    pc.current.onicecandidate = (event) => {
      if (event.candidate && remoteSocketId.current) {
        socket.emit('signal', {
          to: remoteSocketId.current,
          data: {
            type: 'ice-candidate',
            candidate: event.candidate,
          },
        });
      }
    };
    // Connection state monitoring
    pc.current.onconnectionstatechange = () => {
      console.log('Connection:', pc.current.connectionState);
    };
    // Join room
    socket.emit('join', { roomId: ROOM_ID });
    registerSocketEvents();
  };
  const registerSocketEvents = () => {
    socket.on('existing-peers', async (peers) => {
      if (peers.length > 0) {
        remoteSocketId.current = peers[0];
        await createOffer();
      }
    });
    socket.on('peer-joined', async ({ socketId }) => {
      remoteSocketId.current = socketId;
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
  };
  const createOffer = async () => {
    const offer = await pc.current.createOffer();
    await pc.current.setLocalDescription(offer);
    socket.emit('signal', {
      to: remoteSocketId.current,
      data: {
        type: 'offer',
        offer,
      },
    });
  };
  const handleOffer = async (offer) => {
    await pc.current.setRemoteDescription(offer);
    const answer = await pc.current.createAnswer();
    await pc.current.setLocalDescription(answer);
    socket.emit('signal', {
      to: remoteSocketId.current,
      data: {
        type: 'answer',
        answer,
      },
    });
    // Flush ICE queue
    iceQueue.current.forEach((c) => pc.current.addIceCandidate(c));
    iceQueue.current = [];
  };
  const handleIncomingIce = async (candidate) => {
    if (pc.current.remoteDescription) {
      await pc.current.addIceCandidate(candidate);
      // console.log("ice added");
    } else {
      iceQueue.current.push(candidate);
    }
  };
  const resetPeer = () => {
    if (pc.current) {
      pc.current.close();
      pc.current = null;
    }
  };
  const cleanup = () => {
    if (socket.connected) {
      socket.disconnect();
      console.log('disconnected');
    }
    if (pc.current) pc.current.close();
  };
  return (
    <div>
      <h2>Video Call</h2>
      localVideo && <video ref={localVideo} autoPlay muted playsInline width="300" />
      remoteVideo && <video ref={remoteVideo} autoPlay playsInline width="300" />
    </div>
  );
}
