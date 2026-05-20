import express from 'express';
import { prisma } from '../server.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();
router.use(requireAdmin);

// GET /api/admin/users
router.get('/users', async (req, res) => {
  const users = await prisma.user.findMany({
    select: { id: true, username: true, email: true, role: true, createdAt: true }
  });
  res.json(users);
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', async (req, res) => {
  await prisma.user.delete({ where: { id: parseInt(req.params.id) } });
  res.json({ message: 'Пользователь удалён' });
});

// PATCH /api/admin/users/:id/role
router.patch('/users/:id/role', async (req, res) => {
  const { role } = req.body;
  const user = await prisma.user.update({
    where: { id: parseInt(req.params.id) },
    data: { role }
  });
  res.json(user);
});

// GET /api/admin/tutors
router.get('/tutors', async (req, res) => {
  const tutors = await prisma.tutor.findMany({
    include: { user: { select: { username: true, email: true } } }
  });
  res.json(tutors);
});

// DELETE /api/admin/tutors/:id
router.delete('/tutors/:id', async (req, res) => {
  await prisma.tutor.delete({ where: { id: parseInt(req.params.id) } });
  res.json({ message: 'Репетитор удалён' });
});

// GET /api/admin/reviews
router.get('/reviews', async (req, res) => {
  const reviews = await prisma.review.findMany({
    include: {
      student: { select: { username: true } },
      tutor: { include: { user: { select: { username: true } } } }
    },
    orderBy: { createdAt: 'desc' }
  });
  res.json(reviews);
});

// DELETE /api/admin/reviews/:id
router.delete('/reviews/:id', async (req, res) => {
  await prisma.review.delete({ where: { id: parseInt(req.params.id) } });
  res.json({ message: 'Отзыв удалён' });
});

// GET /api/admin/bookings
router.get('/bookings', async (req, res) => {
  const bookings = await prisma.booking.findMany({
    include: {
      student: { select: { username: true } },
      tutor: { include: { user: { select: { username: true } } } }
    },
    orderBy: { date: 'desc' }
  });
  res.json(bookings);
});

// GET /api/admin/chat
router.get('/chat', async (req, res) => {
  const messages = await prisma.chatMessage.findMany({
    include: { sender: { select: { username: true, role: true } } },
    orderBy: { timestamp: 'asc' },
    take: 200
  });
  res.json(messages);
});

// GET /api/admin/stats
router.get('/stats', async (req, res) => {
  const [users, tutors, reviews, bookings, applications, changes] = await Promise.all([
    prisma.user.count(),
    prisma.tutor.count(),
    prisma.review.count(),
    prisma.booking.count(),
    prisma.tutorApplication.count({ where: { status: 'PENDING' } }),
    prisma.tutorProfileChange.count({ where: { status: 'PENDING' } }),
  ]);
  res.json({ users, tutors, reviews, bookings, applications, changes });
});

// ── ЗАЯВКИ РЕПЕТИТОРОВ ─────────────────────────────────────────

// GET /api/admin/applications — все заявки
router.get('/applications', async (req, res) => {
  const apps = await prisma.tutorApplication.findMany({
    include: { user: { select: { username: true, email: true } } },
    orderBy: { createdAt: 'desc' }
  });
  res.json(apps);
});

// PATCH /api/admin/applications/:id/approve — одобрить заявку
router.patch('/applications/:id/approve', async (req, res) => {
  const id = parseInt(req.params.id);
  const app = await prisma.tutorApplication.findUnique({
    where: { id }, include: { user: true }
  });
  if (!app) return res.status(404).json({ error: 'Заявка не найдена' });

  await prisma.$transaction(async (tx) => {
    // Обновить статус заявки
    await tx.tutorApplication.update({ where: { id }, data: { status: 'APPROVED' } });
    // Изменить роль пользователя на TUTOR
    await tx.user.update({ where: { id: app.userId }, data: { role: 'TUTOR' } });
    // Создать/обновить профиль репетитора с данными из заявки
    await tx.tutor.upsert({
      where: { userId: app.userId },
      update: {
        fullName: app.fullName,
        subjects: app.subject,
        education: app.education,
        experience: parseInt(app.experience) || 0,
        bio: app.resumeText || null,
        approved: true,
      },
      create: {
        userId: app.userId,
        fullName: app.fullName,
        subjects: app.subject,
        education: app.education,
        experience: parseInt(app.experience) || 0,
        bio: app.resumeText || null,
        pricePerHour: 500,
        rating: 0,
        reviewCount: 0,
        approved: true,
      }
    });
  });
  res.json({ message: 'Заявка одобрена, репетитор создан' });
});

// PATCH /api/admin/applications/:id/reject — отклонить заявку
router.patch('/applications/:id/reject', async (req, res) => {
  const { adminNote } = req.body;
  const app = await prisma.tutorApplication.update({
    where: { id: parseInt(req.params.id) },
    data: { status: 'REJECTED', adminNote }
  });
  res.json(app);
});

// ── ИЗМЕНЕНИЯ ПРОФИЛЯ РЕПЕТИТОРА ───────────────────────────────

// GET /api/admin/profile-changes — все ожидающие изменения
router.get('/profile-changes', async (req, res) => {
  const changes = await prisma.tutorProfileChange.findMany({
    where: { status: 'PENDING' },
    include: { tutor: { include: { user: { select: { username: true } } } } },
    orderBy: { createdAt: 'desc' }
  });
  res.json(changes);
});

// PATCH /api/admin/profile-changes/:id/approve — применить изменения
router.patch('/profile-changes/:id/approve', async (req, res) => {
  const id = parseInt(req.params.id);
  const change = await prisma.tutorProfileChange.findUnique({ where: { id } });
  if (!change) return res.status(404).json({ error: 'Изменение не найдено' });

  const data = JSON.parse(change.changes);
  await prisma.$transaction(async (tx) => {
    await tx.tutor.update({
      where: { id: change.tutorId },
      data: {
        fullName: data.fullName,
        bio: data.bio,
        subjects: data.subjects,
        experience: data.experience ? parseInt(data.experience) : undefined,
        education: data.education,
        pricePerHour: data.pricePerHour ? parseFloat(data.pricePerHour) : undefined,
      }
    });
    await tx.tutorProfileChange.update({ where: { id }, data: { status: 'APPROVED' } });
  });
  res.json({ message: 'Изменения применены' });
});

// PATCH /api/admin/profile-changes/:id/reject — отклонить изменения
router.patch('/profile-changes/:id/reject', async (req, res) => {
  const { adminNote } = req.body;
  const change = await prisma.tutorProfileChange.update({
    where: { id: parseInt(req.params.id) },
    data: { status: 'REJECTED', adminNote }
  });
  res.json(change);
});

export default router;
