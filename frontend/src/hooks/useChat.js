import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

export function useChat(token, user) {
  const [messages, setMessages] = useState([]);
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!token) return;

    const socket = io('http://localhost:3001', { auth: { token } });
    socketRef.current = socket;

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('history', (msgs) => setMessages(msgs));
    socket.on('newMessage', (msg) => setMessages(prev => [...prev, msg]));
    socket.on('messagesRead', () =>
      setMessages(prev => prev.map(m => ({ ...m, readByAdmin: true })))
    );

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token]);

  const sendMessage = (text) => {
    if (!text?.trim() || !socketRef.current) return;
    socketRef.current.emit('sendMessage', text.trim());
  };

  return { messages, connected, sendMessage };
}
