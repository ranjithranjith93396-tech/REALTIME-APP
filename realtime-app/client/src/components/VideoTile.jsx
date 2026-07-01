import { useEffect, useRef } from 'react';

export default function VideoTile({ stream, label, muted }) {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div style={{ position: 'relative', background: '#111', borderRadius: 8, overflow: 'hidden' }}>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={muted}
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
      <span style={{
        position: 'absolute', bottom: 6, left: 8, color: '#fff',
        fontSize: 12, background: 'rgba(0,0,0,0.5)', padding: '2px 6px', borderRadius: 4
      }}>
        {label}
      </span>
    </div>
  );
}
