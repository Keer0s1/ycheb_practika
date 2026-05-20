import express from 'express';
import { prisma } from '../server.js';

const router = express.Router();

// GET /api/tutors - список репетиторов
router.get('/', async (req, res) => {
  try {
    const { search, subject, minPrice, maxPrice, page = 1, limit = 12 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = { approved: true };  // только одобренные карточки
    if (subject) where.subjects = { contains: subject, mode: 'insensitive' };
    if (minPrice || maxPrice) {
      where.pricePerHour = {};
      if (minPrice) where.pricePerHour.gte = parseFloat(minPrice);
      if (maxPrice) where.pricePerHour.lte = parseFloat(maxPrice);
    }

    const tutors = await prisma.tutor.findMany({
      where,
      include: {
        user: { select: { username: true, email: true } },
        reviews: { select: { rating: true } }
      },
      skip,
      take: parseInt(limit),
      orderBy: { rating: 'desc' }
    });

    const total = await prisma.tutor.count({ where });
    res.json({ tutors, total, pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// GET /api/tutors/:id
router.get('/:id', async (req, res) => {
  try {
    const tutor = await prisma.tutor.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        user: { select: { username: true, email: true } },
        reviews: {
          include: { student: { select: { username: true } } },
          orderBy: { createdAt: 'desc' }
        }
      }
    });
    if (!tutor) return res.status(404).json({ message: 'Репетитор не найден' });
    res.json(tutor);
  } catch (err) {
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// PATCH /api/tutors/:id - обновить профиль (только сам репетитор)
router.patch('/:id', async (req, res) => {
  try {
    const { bio, subjects, pricePerHour, photoUrl } = req.body;
    const tutor = await prisma.tutor.update({
      where: { id: parseInt(req.params.id) },
      data: { bio, subjects, pricePerHour: parseFloat(pricePerHour), photoUrl }
    });
    res.json(tutor);
  } catch (err) {
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

export default router;
