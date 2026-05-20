import express from 'express';
import { prisma } from '../server.js';

const router = express.Router();

// GET /api/chat - получить сообщения
router.get('/', async (req, res) => {
  try {
    const messages = await prisma.chatMessage.findMany({
      include: { sender: { select: { username: true, role: true } } },
      orderBy: { timestamp: 'asc' },
      take: 100
    });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// POST /api/chat - отправить сообщение
router.post('/', async (req, res) => {
  try {
    const { message } = req.body;
    if (!message?.trim()) return res.status(400).json({ message: 'Пустое сообщение' });

    const msg = await prisma.chatMessage.create({
      data: { message: message.trim(), senderId: req.user.id },
      include: { sender: { select: { username: true, role: true } } }
    });
    res.status(201).json(msg);
  } catch (err) {
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

export default router;
