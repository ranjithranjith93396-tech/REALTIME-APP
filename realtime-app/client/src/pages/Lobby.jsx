import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

export default function Lobby() {
  const [joinCode, setJoinCode] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const createRoom = async () => {
    try {
      const res = await api.post('/api/rooms');
      navigate(`/room/${res.data.roomCode}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create room');
    }
  };

  const joinRoom = async () => {
    if (!joinCode.trim()) return;
    try {
      await api.get(`/api/rooms/${joinCode}`);
      navigate(`/room/${joinCode}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Room not found');
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: '80px auto', textAlign: 'center' }}>
      <h2>Lobby</h2>
      <button onClick={createRoom} style={{ marginBottom: 24, padding: '10px 20px' }}>
        Create New Room
      </button>
      <div>
        <input
          placeholder="Enter room code"
          value={joinCode}
          onChange={(e) => setJoinCode(e.target.value)}
          style={{ marginRight: 8 }}
        />
        <button onClick={joinRoom}>Join Room</button>
      </div>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
}
