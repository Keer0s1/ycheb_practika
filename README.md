# EduMatch — Платформа для поиска репетиторов

> Полноценное веб-приложение для соединения студентов с репетиторами.  
> Стек: **React + Vite** (фронтенд) | **Express + Prisma + PostgreSQL** (бэкенд) | **Socket.io** (чат)

---

## 📋 Структура проекта

```
practika/
├── frontend/          # React-приложение (Vite)
│   └── src/
│       ├── components/    # UI-компоненты (Navbar, TutorCard)
│       ├── pages/         # Страницы (Home, Tutors, Login, Register, Admin, Chat)
│       ├── hooks/         # Кастомные хуки (useTutors, useChat, useBooking)
│       ├── services/      # API-слой (api.js)
│       ├── context/       # AuthContext
│       └── assets/        # Статические файлы
├── backend/           # Express-сервер
│   ├── src/
│   │   ├── api/           # Маршруты (auth, tutors, reviews, bookings, admin, chat)
│   │   ├── middleware/    # JWT-авторизация
│   │   └── server.js      # Точка входа + Socket.io
│   └── prisma/
│       └── schema.prisma  # Схема базы данных
└── database/
    └── edumatch.sql       # SQL-скрипт создания БД
```

---

## ⚙️ Требования

- **Node.js** >= 18
- **PostgreSQL** >= 14 (pgAdmin 4)
- **npm** >= 9

---

## 🚀 Быстрый старт

### 1. Клонировать репозиторий
```bash
git clone <ваш-репозиторий>
cd practika
```

### 2. Настроить базу данных

Создайте файл `backend/.env`:
```env
DATABASE_URL="postgresql://postgres:12345@localhost:5432/edumatch?schema=public"
JWT_SECRET="edumatch_super_secret_key_2024"
PORT=3001
```

### 3. Запустить бэкенд
```bash
cd backend
npm install
npx prisma migrate dev --name init
node src/seed.js        # Заполнить тестовыми данными
node src/server.js      # Запустить сервер
```

Бэкенд доступен на: **http://localhost:3001**

### 4. Запустить фронтенд
```bash
cd frontend
npm install
npm run dev
```

Фронтенд доступен на: **http://localhost:5173**

---

## 👤 Тестовые аккаунты

| Роль | Email | Пароль |
|------|-------|--------|
| Администратор | admin@edumatch.ru | admin123 |
| Репетитор | tutor1@edumatch.ru | tutor123 |

---

## 🗄️ База данных

| Таблица | Описание |
|---------|----------|
| `User` | Пользователи (студенты, репетиторы, администраторы) |
| `Tutor` | Профили репетиторов (1:1 с User) |
| `Review` | Отзывы студентов о репетиторах |
| `Booking` | Записи на занятия |
| `ChatMessage` | Сообщения чата поддержки |

---

## 📡 API Endpoints

| Метод | URL | Описание |
|-------|-----|----------|
| POST | `/api/auth/register` | Регистрация |
| POST | `/api/auth/login` | Вход |
| GET | `/api/tutors` | Список репетиторов |
| GET | `/api/tutors/:id` | Профиль репетитора |
| POST | `/api/bookings` | Создать запись |
| POST | `/api/reviews` | Оставить отзыв |
| GET | `/api/admin/stats` | Статистика (Admin) |

---

## 🔌 WebSocket (Socket.io)

Чат поддержки реализован через WebSocket:
- Авторизация по JWT-токену при подключении
- Мгновенная доставка сообщений
- Галочки прочтения (✓ отправлено, ✓✓ прочитано админом)

---

## 📦 Технологии

### Frontend
- React 18 + Vite
- React Router v6
- Context API (AuthContext)
- Custom Hooks (useTutors, useChat, useBooking)
- Socket.io-client
- Vanilla CSS (CSS Modules-подобная структура)

### Backend
- Node.js + Express
- Prisma ORM + PostgreSQL
- JWT (jsonwebtoken)
- bcryptjs
- Socket.io

---

## 📄 Лицензия

MIT
