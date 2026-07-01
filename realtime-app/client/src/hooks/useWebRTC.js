import { useEffect, useRef, useState, useCallback } from 'react';
import { getRtcConfig } from '../utils/webrtcConfig';

// Manages: local camera/mic stream, one RTCPeerConnection per remote peer (mesh),
// screen-share track swapping, and exposes remote streams keyed by socketId.
export function useWebRTC(socketRef, roomCode, userName) {
  const [localStream, setLocalStream] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState({}); // socketId -> MediaStream
  const [isScreenSharing, setIsScreenSharing] = useState(false);

  const peerConnections = useRef({}); // socketId -> RTCPeerConnection
  const localStreamRef = useRef(null);
  const cameraTrackRef = useRef(null);

  const createPeerConnection = useCallback((peerSocketId) => {
    const pc = new RTCPeerConnection(getRtcConfig());

    // Send our local tracks to this new peer
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => {
        pc.addTrack(track, localStreamRef.current);
      });
    }

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socketRef.current.emit('ice-candidate', {
          to: peerSocketId,
          candidate: event.candidate
        });
      }
    };

    pc.ontrack = (event) => {
      setRemoteStreams((prev) => ({
        ...prev,
        [peerSocketId]: event.streams[0]
      }));
    };

    pc.onconnectionstatechange = () => {
      if (['disconnected', 'failed', 'closed'].includes(pc.connectionState)) {
        delete peerConnections.current[peerSocketId];
        setRemoteStreams((prev) => {
          const next = { ...prev };
          delete next[peerSocketId];
          return next;
        });
      }
    };

    peerConnections.current[peerSocketId] = pc;
    return pc;
  }, [socketRef]);

  // Acquire camera/mic, then join the signaling room
  useEffect(() => {
    let mounted = true;

    async function init() {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      if (!mounted) return;
      localStreamRef.current = stream;
      cameraTrackRef.current = stream.getVideoTracks()[0];
      setLocalStream(stream);

      const socket = socketRef.current;
      if (!socket) return;

      socket.emit('join-room', { roomCode, name: userName });

      // Peers already in the room: we initiate offers to each
      socket.on('existing-peers', async (peers) => {
        for (const peer of peers) {
          const pc = createPeerConnection(peer.socketId);
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          socket.emit('webrtc-offer', { to: peer.socketId, offer });
        }
      });

      // A new peer joined after us: wait for their offer (they initiate to us via existing-peers on their side... 
      // but symmetry requires us to also be ready to receive an offer from them)
      socket.on('peer-joined', () => {
        // no-op here; the new peer will send us an offer since we appear in their existing-peers list
      });

      socket.on('webrtc-offer', async ({ from, offer }) => {
        const pc = createPeerConnection(from);
        await pc.setRemoteDescription(new RTCSessionDescription(offer));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit('webrtc-answer', { to: from, answer });
      });

      socket.on('webrtc-answer', async ({ from, answer }) => {
        const pc = peerConnections.current[from];
        if (pc) {
          await pc.setRemoteDescription(new RTCSessionDescription(answer));
        }
      });

      socket.on('ice-candidate', async ({ from, candidate }) => {
        const pc = peerConnections.current[from];
        if (pc) {
          try {
            await pc.addIceCandidate(new RTCIceCandidate(candidate));
          } catch (err) {
            console.error('Error adding ICE candidate', err);
          }
        }
      });

      socket.on('peer-left', ({ socketId }) => {
        const pc = peerConnections.current[socketId];
        if (pc) {
          pc.close();
          delete peerConnections.current[socketId];
        }
        setRemoteStreams((prev) => {
          const next = { ...prev };
          delete next[socketId];
          return next;
        });
      });
    }

    init();

    return () => {
      mounted = false;
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      Object.values(peerConnections.current).forEach((pc) => pc.close());
      peerConnections.current = {};
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomCode, userName, createPeerConnection]);

  // Replace the outgoing video track in every peer connection (used for screen share toggle)
  const replaceVideoTrack = useCallback((newTrack) => {
    Object.values(peerConnections.current).forEach((pc) => {
      const sender = pc.getSenders().find((s) => s.track && s.track.kind === 'video');
      if (sender) sender.replaceTrack(newTrack);
    });
  }, []);

  const startScreenShare = useCallback(async () => {
    const displayStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
    const screenTrack = displayStream.getVideoTracks()[0];

    replaceVideoTrack(screenTrack);
    setIsScreenSharing(true);
    socketRef.current?.emit('screen-share-status', { sharing: true });

    // When the user stops sharing via the browser's native UI, revert to camera
    screenTrack.onended = () => {
      stopScreenShare();
    };
  }, [replaceVideoTrack, socketRef]);

  const stopScreenShare = useCallback(() => {
    if (cameraTrackRef.current) {
      replaceVideoTrack(cameraTrackRef.current);
    }
    setIsScreenSharing(false);
    socketRef.current?.emit('screen-share-status', { sharing: false });
  }, [replaceVideoTrack, socketRef]);

  const toggleMic = useCallback((enabled) => {
    localStreamRef.current?.getAudioTracks().forEach((t) => (t.enabled = enabled));
  }, []);

  const toggleCamera = useCallback((enabled) => {
    localStreamRef.current?.getVideoTracks().forEach((t) => (t.enabled = enabled));
  }, []);

  return {
    localStream,
    remoteStreams,
    isScreenSharing,
    startScreenShare,
    stopScreenShare,
    toggleMic,
    toggleCamera
  };
}
