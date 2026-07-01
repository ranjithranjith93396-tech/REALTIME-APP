import { useEffect, useState } from 'react';

export default function ChatPanel({ socketRef, roomCode, userName }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;
    socket.on('chat-message', (msg) => setMessages((prev) => [...prev, msg]));
  }, [socketRef]);

  const send = () => {
    if (!text.trim()) return;
    const msg = { name: userName, message: text, ts: Date.now() };
    setMessages((prev) => [...prev, msg]);
    socketRef.current.emit('chat-message', { roomCode, name: userName, message: text });
    setText('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 400, border: '1px solid #ccc', borderRadius: 8 }}>
      <div style={{ flex: 1, overflowY: 'auto', padding: 8 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ marginBottom: 4 }}>
            <strong>{m.name}: </strong>{m.message}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', borderTop: '1px solid #ccc' }}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder="Type a message..."
          style={{ flex: 1, border: 'none', padding: 8 }}
        />
        <button onClick={send}>Send</button>
      </div>
    </div>
  );
}
