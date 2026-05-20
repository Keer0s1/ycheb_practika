import { Router } from 'express';
import { prisma } from '../server.js';

const router = Router();

// Репетитор подаёт изменения профиля
router.post('/changes', async (req, res) => {
  if (req.user.role !== 'TUTOR')
    return res.status(403).json({ error: 'Только репетиторы могут редактировать профиль' });

  const tutor = await prisma.tutor.findUnique({ where: { userId: req.user.id } });
  if (!tutor) return res.status(404).json({ error: 'Профиль не найден' });

  const pending = await prisma.tutorProfileChange.findFirst({
    where: { tutorId: tutor.id, status: 'PENDING' }
  });
  if (pending)
    return res.status(400).json({ error: 'У вас уже есть изменение на проверке' });

  const { fullName, bio, subjects, experience, education, pricePerHour } = req.body;
  const change = await prisma.tutorProfileChange.create({
    data: {
      tutorId: tutor.id,
      changes: JSON.stringify({ fullName, bio, subjects, experience, education, pricePerHour })
    }
  });
  res.status(201).json(change);
});

// Получить текущий профиль репетитора
router.get('/profile', async (req, res) => {
  if (req.user.role !== 'TUTOR')
    return res.status(403).json({ error: 'Только для репетиторов' });

  const tutor = await prisma.tutor.findUnique({
    where: { userId: req.user.id },
    include: { user: { select: { username: true, email: true } } }
  });

  const pending = await prisma.tutorProfileChange.findFirst({
    where: { tutorId: tutor?.id, status: 'PENDING' }
  });

  // Последнее отклонённое изменение (чтобы показать причину)
  const rejected = await prisma.tutorProfileChange.findFirst({
    where: { tutorId: tutor?.id, status: 'REJECTED' },
    orderBy: { createdAt: 'desc' }
  });

  res.json({ tutor, hasPendingChange: !!pending, rejectedChange: rejected || null });
});

export default router;
