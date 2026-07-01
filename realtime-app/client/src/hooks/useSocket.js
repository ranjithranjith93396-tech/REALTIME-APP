import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

// Creates a single authenticated socket connection for the lifetime of the component.
export function useSocket() {
  const socketRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const socket = io(process.env.REACT_APP_SOCKET_URL, {
      auth: { token }
    });
    socketRef.current = socket;

    return () => {
      socket.disconnect();
    };
  }, []);

  return socketRef;
}
