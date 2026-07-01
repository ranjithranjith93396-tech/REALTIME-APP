import { useEffect, useRef, useState } from 'react';

export default function Whiteboard({ socketRef, roomCode }) {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef({ x: 0, y: 0 });
  const [color, setColor] = useState('#000000');
  const [width, setWidth] = useState(3);

  const getContext = () => canvasRef.current.getContext('2d');

  const drawLine = (x0, y0, x1, y1, strokeColor, strokeWidth) => {
    const ctx = getContext();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = strokeWidth;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  };

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;

    socket.emit('whiteboard-join', { roomCode });

    socket.on('whiteboard-history', (history) => {
      history.forEach((s) => drawLine(s.x0, s.y0, s.x1, s.y1, s.color, s.width));
    });

    socket.on('whiteboard-draw', (stroke) => {
      drawLine(stroke.x0, stroke.y0, stroke.x1, stroke.y1, stroke.color, stroke.width);
    });

    socket.on('whiteboard-clear', () => {
      const ctx = getContext();
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    });

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomCode]);

  const getRelativePos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handleMouseDown = (e) => {
    drawingRef.current = true;
    lastPointRef.current = getRelativePos(e);
  };

  const handleMouseMove = (e) => {
    if (!drawingRef.current) return;
    const pos = getRelativePos(e);
    const { x: x0, y: y0 } = lastPointRef.current;

    drawLine(x0, y0, pos.x, pos.y, color, width);

    socketRef.current.emit('whiteboard-draw', {
      roomCode, x0, y0, x1: pos.x, y1: pos.y, color, width
    });

    lastPointRef.current = pos;
  };

  const handleMouseUp = () => {
    drawingRef.current = false;
  };

  const handleClear = () => {
    const ctx = getContext();
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    socketRef.current.emit('whiteboard-clear', { roomCode });
  };

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
        <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
        <input
          type="range" min="1" max="20" value={width}
          onChange={(e) => setWidth(Number(e.target.value))}
        />
        <button onClick={handleClear}>Clear Board</button>
      </div>
      <canvas
        ref={canvasRef}
        width={800}
        height={500}
        style={{ border: '1px solid #ccc', background: '#fff', cursor: 'crosshair' }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />
    </div>
  );
}
