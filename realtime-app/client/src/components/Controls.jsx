import { useState } from 'react';

export default function Controls({ onToggleMic, onToggleCamera, onScreenShare, isScreenSharing, onLeave }) {
  const [micOn, setMicOn] = useState(true);
  const [cameraOn, setCameraOn] = useState(true);

  return (
    <div style={{ display: 'flex', gap: 12, justifyContent: 'center', padding: 16 }}>
      <button onClick={() => { const v = !micOn; setMicOn(v); onToggleMic(v); }}>
        {micOn ? 'Mute' : 'Unmute'}
      </button>
      <button onClick={() => { const v = !cameraOn; setCameraOn(v); onToggleCamera(v); }}>
        {cameraOn ? 'Camera Off' : 'Camera On'}
      </button>
      <button onClick={onScreenShare}>
        {isScreenSharing ? 'Stop Sharing' : 'Share Screen'}
      </button>
      <button onClick={onLeave} style={{ background: '#c0392b', color: '#fff' }}>
        Leave
      </button>
    </div>
  );
}
