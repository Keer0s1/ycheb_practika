import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

const COMMENTS = [
  'Отличный преподаватель, всё объясняет понятно. Очень доволен!',
  'Помог подготовиться к экзамену, сдал на отлично.',
  'Профессионал своего дела, рекомендую всем.',
  'Занятия очень продуктивные, материал усваивается легко.',
  'Хороший педагог, находит подход к каждому студенту.',
  'Благодаря урокам улучшил оценки в школе.',
  'Занимаемся уже 3 месяца — результат виден.',
  'Очень терпеливый и грамотный специалист.',
];

async function main() {
  console.log('Заполнение базы данных...');

  const adminEmail    = process.env.ADMIN_EMAIL    || 'admin@edumatch.ru';
  const adminUsername = process.env.ADMIN_USERNAME || 'admin';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
  const adminHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: { username: adminUsername, email: adminEmail, password: adminHash, role: 'ADMIN' }
  });

  const subjects = ['Математика', 'Физика', 'Английский язык', 'Программирование', 'Химия', 'Биология'];
  const names    = ['Александр Петров', 'Мария Иванова', 'Дмитрий Козлов', 'Елена Смирнова', 'Сергей Новиков', 'Анна Морозова'];
  const educations = [
    'МГУ, мех-мат факультет, 2015',
    'МГТУ им. Баумана, физический ф-т, 2018',
    'СПбГУ, иностранные языки, 2017',
    'Высшая школа экономики, ИТ-факультет, 2019',
    'МГУ, химический факультет, 2016',
    'РУДН, биологический факультет, 2018',
  ];

  // Создаём тестовых студентов для отзывов
  const studentUsers = [];
  for (let i = 0; i < 4; i++) {
    const u = await prisma.user.upsert({
      where: { email: `student${i+1}@edumatch.ru` },
      update: {},
      create: {
        username: `Студент ${i+1}`,
        email: `student${i+1}@edumatch.ru`,
        password: await bcrypt.hash('student123', 12),
        role: 'STUDENT'
      }
    });
    studentUsers.push(u);
  }

  // Создаём репетиторов и их отзывы
  for (let i = 0; i < subjects.length; i++) {
    const email    = `tutor${i + 1}@edumatch.ru`;
    const password = await bcrypt.hash('tutor123', 12);

    const user = await prisma.user.upsert({
      where: { email },
      update: {},
      create: { username: names[i], email, password, role: 'TUTOR' }
    });

    // Убедимся что tutor профиль есть с approved:true
    const tutor = await prisma.tutor.upsert({
      where: { userId: user.id },
      update: { fullName: names[i], subjects: subjects[i], education: educations[i], approved: true },
      create: {
        userId: user.id,
        fullName: names[i],
        bio: `Опытный преподаватель по предмету "${subjects[i]}". Помогу разобраться в любой теме, подготовлю к ЕГЭ и ОГЭ.`,
        subjects: subjects[i],
        education: educations[i],
        experience: 3 + i,
        pricePerHour: 700 + i * 150,
        rating: 0,
        reviewCount: 0,
        approved: true,
      }
    });

    // Удаляем старые отзывы для этого репетитора
    await prisma.review.deleteMany({ where: { tutorId: tutor.id } });

    // Создаём настоящие отзывы от студентов
    const reviewCount = 2 + (i % 3); // 2-4 отзыва на репетитора
    const reviews = [];
    for (let j = 0; j < reviewCount; j++) {
      const student = studentUsers[j % studentUsers.length];
      const rating  = 4 + (Math.random() > 0.3 ? 1 : 0); // 4 или 5

      // Создаём завершённое бронирование чтобы отзыв был "честным"
      const existingBooking = await prisma.booking.findFirst({
        where: { tutorId: tutor.id, studentId: student.id, status: 'COMPLETED' }
      });
      if (!existingBooking) {
        await prisma.booking.create({
          data: {
            tutorId: tutor.id,
            studentId: student.id,
            date: new Date(Date.now() - (j + 1) * 7 * 24 * 60 * 60 * 1000),
            status: 'COMPLETED'
          }
        });
      }

      const existingReview = await prisma.review.findFirst({
        where: { tutorId: tutor.id, studentId: student.id }
      });
      if (!existingReview) {
        const r = await prisma.review.create({
          data: {
            tutorId: tutor.id,
            studentId: student.id,
            rating,
            comment: COMMENTS[(i + j) % COMMENTS.length]
          }
        });
        reviews.push(r);
      }
    }

    // Пересчитываем рейтинг из реальных отзывов
    const allReviews = await prisma.review.findMany({ where: { tutorId: tutor.id } });
    if (allReviews.length > 0) {
      const avg = allReviews.reduce((s, r) => s + r.rating, 0) / allReviews.length;
      await prisma.tutor.update({
        where: { id: tutor.id },
        data: {
          rating: Math.round(avg * 10) / 10,
          reviewCount: allReviews.length
        }
      });
    }
  }

  console.log('✅ База данных заполнена!');
  console.log(`📧 Логин админа: ${adminEmail}`);
  console.log(`🔑 Пароль: (см. backend/.env — ADMIN_PASSWORD)`);
  console.log('👨‍🏫 Репетиторы: tutor1@edumatch.ru ... tutor6@edumatch.ru / пароль: tutor123');
  console.log('🎓 Студенты: student1@edumatch.ru ... student4@edumatch.ru / пароль: student123');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
