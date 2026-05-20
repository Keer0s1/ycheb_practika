import express from 'express';
import { prisma } from '../server.js';

const router = express.Router();

// POST /api/reviews — создать отзыв
router.post('/', async (req, res) => {
  try {
    const { tutorId, rating, comment } = req.body;
    const studentId = req.user.id;

    // Только студенты могут оставлять отзывы
    if (req.user.role !== 'STUDENT') {
      return res.status(403).json({ message: 'Оставлять отзывы могут только студенты' });
    }

    // Проверяем завершённое занятие (SELECT с JOIN)
    const booking = await prisma.booking.findFirst({
      where: { tutorId: parseInt(tutorId), studentId, status: 'COMPLETED' }
    });
    if (!booking) {
      return res.status(403).json({
        message: 'Отзыв можно оставить только после завершённого занятия с этим репетитором'
      });
    }

    // Проверяем, что студент ещё не оставлял отзыв этому репетитору
    const existing = await prisma.review.findFirst({
      where: { tutorId: parseInt(tutorId), studentId }
    });
    if (existing) {
      return res.status(400).json({ message: 'Вы уже оставили отзыв этому репетитору' });
    }

    const review = await prisma.review.create({
      data: {
        tutorId: parseInt(tutorId),
        studentId,
        rating: parseInt(rating),
        comment: comment?.trim() || null
      }
    });

    // Пересчитать рейтинг репетитора из реальных отзывов
    const allReviews = await prisma.review.findMany({ where: { tutorId: parseInt(tutorId) } });
    const avgRating  = allReviews.reduce((s, r) => s + r.rating, 0) / allReviews.length;
    await prisma.tutor.update({
      where: { id: parseInt(tutorId) },
      data: { rating: Math.round(avgRating * 10) / 10, reviewCount: allReviews.length }
    });

    res.status(201).json(review);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// DELETE /api/reviews/:id
router.delete('/:id', async (req, res) => {
  try {
    await prisma.review.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'Отзыв удалён' });
  } catch (err) {
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

export default router;
