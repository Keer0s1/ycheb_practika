import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { prisma } from '../server.js';

const router = Router();

const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `tutor_${req.user.id}_${Date.now()}${ext}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Только изображения'));
  }
});

router.post('/photo', upload.single('photo'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Файл не загружен' });
  if (req.user.role !== 'TUTOR') return res.status(403).json({ error: 'Только для репетиторов' });

  const photoUrl = `/uploads/${req.file.filename}`;
  const tutor = await prisma.tutor.findUnique({ where: { userId: req.user.id } });
  if (!tutor) return res.status(404).json({ error: 'Профиль не найден' });

  await prisma.tutor.update({ where: { id: tutor.id }, data: { photoUrl } });
  res.json({ photoUrl });
});

export default router;
