import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { io } from 'socket.io-client';
import './Chat.css';

let socket = null;

// Компонент галочек
function Ticks({ readByAdmin }) {
  return (
    <span className={`ticks ${readByAdmin ? 'read' : 'sent'}`} title={readByAdmin ? 'Прочитано' : 'Отправлено'}>
      {readByAdmin ? '✓✓' : '✓'}
    </span>
  );
}

export default function Chat() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [connected, setConnected] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    socket = io('http://localhost:3001', { auth: { token } });

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    // История сообщений
    socket.on('history', (msgs) => setMessages(msgs));

    // Новое сообщение
    socket.on('newMessage', (msg) => {
      setMessages(prev => [...prev, msg]);
    });

    // Админ прочитал — обновить все галочки
    socket.on('messagesRead', () => {
      setMessages(prev => prev.map(m => ({ ...m, readByAdmin: true })));
    });

    return () => {
      socket?.disconnect();
      socket = null;
    };
  }, [user, token]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim() || !socket) return;
    socket.emit('sendMessage', text.trim());
    setText('');
  };

  return (
    <div className="page">
      <div className="container">
        <div className="chat-wrapper animate-up">
          <div className="chat-header">
            <div className="chat-icon">💬</div>
            <div>
              <h1 className="chat-title">Чат поддержки</h1>
              <p className="chat-subtitle">Мы онлайн и готовы помочь</p>
            </div>
            <div className="chat-online">
              <span className={`dot ${connected ? '' : 'dot-off'}`} />
              {connected ? 'Онлайн' : 'Подключение...'}
            </div>
          </div>

          <div className="chat-messages">
            {messages.length === 0 ? (
              <div className="chat-empty">
                <p>Задайте любой вопрос — мы поможем!</p>
              </div>
            ) : (
              messages.map(m => {
                const isMe = (m.sender?.id ?? m.senderId) === user?.id;
                const isAdmin = m.sender?.role === 'ADMIN';
                return (
                  <div key={m.id} className={`message ${isMe ? 'mine' : 'theirs'}`}>
                    {!isMe && (
                      <div className="msg-avatar">
                        {isAdmin ? '🛡' : m.sender?.username?.[0]?.toUpperCase()}
                      </div>
                    )}
                    <div className={`msg-bubble ${isAdmin ? 'admin' : ''}`}>
                      {!isMe && (
                        <div className="msg-name">{isAdmin ? 'Поддержка' : m.sender?.username}</div>
                      )}
                      <div className="msg-text">{m.message}</div>
                      <div className="msg-footer">
                        <span className="msg-time">
                          {new Date(m.timestamp).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        {/* Галочки только у своих сообщений (не от админа) */}
                        {isMe && !isAdmin && <Ticks readByAdmin={m.readByAdmin} />}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          <form className="chat-input-form" onSubmit={handleSend}>
            <input
              className="form-input chat-input"
              placeholder="Напишите сообщение..."
              value={text}
              onChange={e => setText(e.target.value)}
            />
            <button className="btn btn-primary" type="submit" disabled={!text.trim() || !connected}>
              Отправить
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
