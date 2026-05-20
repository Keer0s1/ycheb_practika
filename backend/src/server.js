import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

import authRoutes from './api/auth.js';
import tutorRoutes from './api/tutors.js';
import reviewRoutes from './api/reviews.js';
import bookingRoutes from './api/bookings.js';
import adminRoutes from './api/admin.js';
import chatRoutes from './api/chat.js';
import applicationRoutes from './api/applications.js';
import tutorProfileRoutes from './api/tutorProfile.js';
import uploadRoutes from './api/upload.js';
import { verifyToken } from './middleware/auth.js';

dotenv.config();

export const prisma = new PrismaClient();

const app = express();
const httpServer = createServer(app);

export const io = new Server(httpServer, {
  cors: { origin: 'http://localhost:5173', credentials: true }
});

// Socket.io JWT middleware
io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) return next(new Error('Unauthorized'));
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.user = decoded;
    next();
  } catch {
    next(new Error('Unauthorized'));
  }
});

io.on('connection', (socket) => {
  const isAdmin = socket.user?.role === 'ADMIN';
  console.log(`[WS] user#${socket.user?.id} (${socket.user?.role}) подключён`);

  // Загрузить историю
  prisma.chatMessage.findMany({
    include: { sender: { select: { id: true, username: true, role: true } } },
    orderBy: { timestamp: 'asc' },
    take: 100
  }).then(messages => {
    socket.emit('history', messages);
  });

  // Если admin подключился — пометить все непрочитанные как прочитанные
  if (isAdmin) {
    prisma.chatMessage.updateMany({
      where: { readByAdmin: false },
      data: { readByAdmin: true }
    }).then(({ count }) => {
      if (count > 0) {
        // Уведомить всех о прочтении
        io.emit('messagesRead');
        console.log(`[WS] Админ прочитал ${count} сообщений`);
      }
    });
  }

  // Получить сообщение от клиента
  socket.on('sendMessage', async (text) => {
    if (!text?.trim()) return;
    try {
      const saved = await prisma.chatMessage.create({
        data: {
          message: text.trim(),
          senderId: socket.user.id,
          // Если сам админ пишет — считается прочитанным
          readByAdmin: isAdmin
        },
        include: { sender: { select: { id: true, username: true, role: true } } }
      });
      io.emit('newMessage', saved);
    } catch (err) {
      console.error('[WS] Ошибка:', err);
    }
  });

  // Админ вручную отметил прочитанными
  socket.on('markRead', async () => {
    if (!isAdmin) return;
    await prisma.chatMessage.updateMany({
      where: { readByAdmin: false },
      data: { readByAdmin: true }
    });
    io.emit('messagesRead');
  });

  socket.on('disconnect', () => {
    console.log(`[WS] user#${socket.user?.id} отключён`);
  });
});

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/tutors', tutorRoutes);
app.use('/api/reviews', verifyToken, reviewRoutes);
app.use('/api/bookings', verifyToken, bookingRoutes);
app.use('/api/admin', verifyToken, adminRoutes);
app.use('/api/chat', verifyToken, chatRoutes);
app.use('/api/applications', verifyToken, applicationRoutes);
app.use('/api/tutor', verifyToken, tutorProfileRoutes);
app.use('/api/upload', verifyToken, uploadRoutes);
app.use('/uploads', express.static('uploads'));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`✅ Backend запущен на http://localhost:${PORT}`);
  console.log(`🔌 WebSocket (Socket.io) готов`);
});
