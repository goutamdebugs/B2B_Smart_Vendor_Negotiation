import { useEffect, useRef, useState } from 'react';
import { createSocket } from '../socket/socket';

export const useSocket = () => {
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    try {
      const socket = createSocket();
      socketRef.current = socket;
      socket.on('connect', () => setIsConnected(true));
      socket.on('disconnect', () => setIsConnected(false));
    } catch (e) {
      console.error('Socket creation failed:', e);
    }
    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  return { socket: socketRef.current, isConnected };
};