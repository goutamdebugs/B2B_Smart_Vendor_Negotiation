import { useState, useEffect, useRef, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { useSocket } from '../../hooks/useSocket';
import api from '../../api/axios';

export default function Chat() {
  const { quoteId } = useParams();
  const { user, logout } = useContext(AuthContext);
  const { socket, isConnected } = useSocket();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [roomId, setRoomId] = useState(null);
  const chatEndRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const init = async () => {
      try {
        const { data: roomRes } = await api.get(`/negotiations/room/quote/${quoteId}`);
        if (roomRes.Success) {
          setRoomId(roomRes.Result.id);
          const { data: msgRes } = await api.get(`/negotiations/rooms/${roomRes.Result.id}/messages`);
          if (msgRes.Success) setMessages(msgRes.Result);
        }
      } catch (e) {
        console.error('Failed to load chat');
      }
    };
    init();
  }, [quoteId]);

  useEffect(() => {
    if (!socket || !isConnected || !roomId) return;
    socket.emit('joinNegotiationRoom', { quoteId: Number(quoteId) });
    const handler = (msg) => setMessages(prev => [...prev, msg]);
    socket.on('newMessage', handler);
    return () => {
      socket.emit('leaveNegotiationRoom', { quoteId: Number(quoteId) });
      socket.off('newMessage', handler);
    };
  }, [socket, isConnected, roomId, quoteId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !roomId) return;
    try {
      await api.post('/negotiations/messages', {
        negotiationRoomId: roomId,
        message: newMessage.trim(),
      });
      setNewMessage('');
    } catch (e) {
      alert('Failed to send');
    }
  };

  return (
    <div className="h-screen flex flex-col">
      <div className="p-4 bg-white shadow flex justify-between items-center">
        <h2 className="font-bold">Chat – Quote #{quoteId}</h2>
        <span className="text-sm text-gray-600">Socket: {isConnected ? '🟢' : '🔴'}</span>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.senderType === 'buyer' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-xs p-2 rounded ${msg.senderType === 'buyer' ? 'bg-blue-100' : 'bg-green-100'}`}>
              <p className="text-xs font-bold">{msg.senderType} #{msg.senderId}</p>
              <p>{msg.message}</p>
              <p className="text-xs text-gray-400">{new Date(msg.createdAt).toLocaleTimeString()}</p>
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>
      <div className="p-4 bg-white flex gap-2">
        <input
          className="flex-1 border p-2 rounded"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="Type message..."
        />
        <button onClick={sendMessage} className="bg-blue-600 text-white px-4 py-2 rounded">Send</button>
      </div>
    </div>
  );
}