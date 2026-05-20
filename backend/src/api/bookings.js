import express from 'express';
import { prisma } from '../server.js';

const router = express.Router();

// POST /api/bookings — записаться к репетитору (только студенты)
router.post('/', async (req, res) => {
  try {
    if (req.user.role !== 'STUDENT') {
      return res.status(403).json({ message: 'Записаться на занятие могут только студенты' });
    }
    const { tutorId, date } = req.body;
    const studentId = req.user.id;

    const booking = await prisma.booking.create({
      data: { tutorId: parseInt(tutorId), studentId, date: new Date(date) },
      include: {
        tutor: { include: { user: { select: { username: true } } } }
      }
    });
    res.status(201).json(booking);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// GET /api/bookings/my — мои бронирования
router.get('/my', async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: { studentId: req.user.id },
      include: {
        tutor: { include: { user: { select: { username: true } } } }
      },
      orderBy: { date: 'desc' }
    });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// PATCH /api/bookings/:id/status — обновить статус
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await prisma.booking.update({
      where: { id: parseInt(req.params.id) },
      data: { status }
    });
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

export default router;
