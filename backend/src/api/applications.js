import { Router } from 'express';
import { prisma } from '../server.js';

const router = Router();

// Подать анкету репетитора (только TUTOR, у которого нет одобренной заявки)
router.post('/', async (req, res) => {
  const { fullName, subject, education, experience, resumeText } = req.body;
  const userId = req.user.id;

  if (req.user.role !== 'TUTOR')
    return res.status(403).json({ error: 'Только репетиторы могут подавать анкету' });

  const existing = await prisma.tutorApplication.findUnique({ where: { userId } });
  if (existing && existing.status === 'APPROVED')
    return res.status(400).json({ error: 'Ваша анкета уже одобрена' });
  if (existing && existing.status === 'PENDING')
    return res.status(400).json({ error: 'Анкета уже отправлена и ожидает проверки', status: existing.status });

  if (!fullName || !subject || !education || !experience)
    return res.status(400).json({ error: 'Заполните все обязательные поля' });

  const app = await prisma.tutorApplication.create({
    data: { userId, fullName, subject, education, experience, resumeText }
  });
  res.status(201).json(app);
});

// Получить статус своей заявки
router.get('/my', async (req, res) => {
  const app = await prisma.tutorApplication.findUnique({
    where: { userId: req.user.id }
  });
  res.json(app);
});

export default router;
