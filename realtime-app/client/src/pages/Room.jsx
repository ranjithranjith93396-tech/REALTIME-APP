import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSocket } from '../hooks/useSocket';
import { useWebRTC } from '../hooks/useWebRTC';
import VideoGrid from '../components/VideoGrid';
import Controls from '../components/Controls';
import Whiteboard from '../components/Whiteboard';
import ChatPanel from '../components/ChatPanel';
import FileShare from '../components/FileShare';

export default function Room() {
  const { roomCode } = useParams();
  const navigate = useNavigate();
  const userName = localStorage.getItem('userName') || 'Guest';
  const socketRef = useSocket();
  const [tab, setTab] = useState('chat'); // 'chat' | 'whiteboard' | 'files'

  const {
    localStream,
    remoteStreams,
    isScreenSharing,
    startScreenShare,
    stopScreenShare,
    toggleMic,
    toggleCamera
  } = useWebRTC(socketRef, roomCode, userName);

  const handleScreenShare = () => {
    isScreenSharing ? stopScreenShare() : startScreenShare();
  };

  const handleLeave = () => navigate('/lobby');

  return (
    <div style={{ display: 'flex', gap: 16, padding: 16 }}>
      <div style={{ flex: 2 }}>
        <h3>Room: {roomCode}</h3>
        <VideoGrid localStream={localStream} remoteStreams={remoteStreams} userName={userName} />
        <Controls
          onToggleMic={toggleMic}
          onToggleCamera={toggleCamera}
          onScreenShare={handleScreenShare}
          isScreenSharing={isScreenSharing}
          onLeave={handleLeave}
        />
      </div>

      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
          <button onClick={() => setTab('chat')}>Chat</button>
          <button onClick={() => setTab('whiteboard')}>Whiteboard</button>
          <button onClick={() => setTab('files')}>Files</button>
        </div>
        {tab === 'chat' && <ChatPanel socketRef={socketRef} roomCode={roomCode} userName={userName} />}
        {tab === 'whiteboard' && <Whiteboard socketRef={socketRef} roomCode={roomCode} />}
        {tab === 'files' && <FileShare roomCode={roomCode} />}
      </div>
    </div>
  );
}
