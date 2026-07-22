import { io } from 'socket.io-client';
import { getAccessToken } from '../utils/storage';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export const createSocket = () => {
  const token = getAccessToken();
  if (!token) throw new Error('No token, cannot connect socket');
  return io(SOCKET_URL, {
    auth: { token },
    transports: ['websocket'],
  });
};