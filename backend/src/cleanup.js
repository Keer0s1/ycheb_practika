import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
dotenv.config();
const prisma = new PrismaClient();

// Удалить неодобренных репетиторов (approved = false)
const deleted = await prisma.tutor.deleteMany({ where: { approved: false } });
console.log(`Удалено неодобренных карточек: ${deleted.count}`);

// Одобрить оставшихся seed-репетиторов (role=TUTOR, но approved=false из-за новой миграции)
const updated = await prisma.tutor.updateMany({
  where: { approved: false },
  data: { approved: true }
});
console.log(`Дополнительно одобрено: ${updated.count}`);

await prisma.$disconnect();
console.log('Готово!');
