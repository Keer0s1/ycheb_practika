-- ================================================================
-- EduMatch — Платформа для поиска репетиторов
-- База данных: PostgreSQL
-- Скрипт создания и работы с базой данных
-- ================================================================

-- ================================================================
-- ЧАСТЬ 1: СОЗДАНИЕ ТАБЛИЦ (DDL)
-- ================================================================

-- Таблица пользователей
CREATE TABLE "User" (
  "id"        SERIAL       PRIMARY KEY,
  "username"  VARCHAR(100) NOT NULL UNIQUE,
  "email"     VARCHAR(150) NOT NULL UNIQUE,
  "password"  VARCHAR(255) NOT NULL,
  "role"      VARCHAR(20)  NOT NULL DEFAULT 'STUDENT'
                           CHECK ("role" IN ('STUDENT','TUTOR','ADMIN')),
  "createdAt" TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- Таблица репетиторов (1:1 с User)
CREATE TABLE "Tutor" (
  "id"           SERIAL           PRIMARY KEY,
  "userId"       INTEGER          NOT NULL UNIQUE
                                  REFERENCES "User"("id") ON DELETE CASCADE,
  "bio"          TEXT,
  "subjects"     VARCHAR(200),
  "pricePerHour" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "rating"       DOUBLE PRECISION NOT NULL DEFAULT 0,
  "reviewCount"  INTEGER          NOT NULL DEFAULT 0,
  "photoUrl"     VARCHAR(500)
);

-- Таблица отзывов (M:N между User и Tutor)
CREATE TABLE "Review" (
  "id"        SERIAL    PRIMARY KEY,
  "rating"    INTEGER   NOT NULL DEFAULT 5 CHECK ("rating" BETWEEN 1 AND 5),
  "comment"   TEXT,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "tutorId"   INTEGER   NOT NULL REFERENCES "Tutor"("id") ON DELETE CASCADE,
  "studentId" INTEGER   NOT NULL REFERENCES "User"("id")  ON DELETE CASCADE
);

-- Таблица бронирований (M:N между User и Tutor)
CREATE TABLE "Booking" (
  "id"        SERIAL      PRIMARY KEY,
  "date"      TIMESTAMP   NOT NULL,
  "status"    VARCHAR(20) NOT NULL DEFAULT 'PENDING'
                          CHECK ("status" IN ('PENDING','CONFIRMED','COMPLETED','CANCELED')),
  "createdAt" TIMESTAMP   NOT NULL DEFAULT NOW(),
  "tutorId"   INTEGER     NOT NULL REFERENCES "Tutor"("id") ON DELETE CASCADE,
  "studentId" INTEGER     NOT NULL REFERENCES "User"("id")  ON DELETE CASCADE
);

-- Таблица сообщений чата (1:M с User)
CREATE TABLE "ChatMessage" (
  "id"          SERIAL    PRIMARY KEY,
  "message"     TEXT      NOT NULL,
  "timestamp"   TIMESTAMP NOT NULL DEFAULT NOW(),
  "senderId"    INTEGER   NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "readByAdmin" BOOLEAN   NOT NULL DEFAULT FALSE
);

-- ================================================================
-- ЧАСТЬ 2: SQL-ЗАПРОСЫ
-- ================================================================

-- ----------------------------------------------------------------
-- ЗАПРОС 1: INSERT — добавление пользователей и репетиторов
-- ----------------------------------------------------------------
INSERT INTO "User" ("username", "email", "password", "role") VALUES
  ('Иван Петров',   'ivan@edumatch.ru',    'hashed_pass', 'TUTOR'),
  ('Мария Иванова', 'maria@edumatch.ru',   'hashed_pass', 'TUTOR'),
  ('Студент Тест',  'student@edumatch.ru', 'hashed_pass', 'STUDENT'),
  ('admin',         'admin@edumatch.ru',   'hashed_pass', 'ADMIN');

INSERT INTO "Tutor" ("userId", "bio", "subjects", "pricePerHour", "rating", "reviewCount") VALUES
  (1, 'Преподаватель математики, 7 лет опыта, ЕГЭ 100 баллов', 'Математика', 800, 4.9, 24),
  (2, 'Репетитор по английскому, IELTS 8.0, Cambridge', 'Английский', 1200, 4.7, 18);

-- ----------------------------------------------------------------
-- ЗАПРОС 2: SELECT с условием WHERE
-- ----------------------------------------------------------------
-- Найти всех репетиторов с ценой до 1000 ₽ и рейтингом выше 4.5
SELECT
  u."username"     AS "Репетитор",
  t."subjects"     AS "Предмет",
  t."pricePerHour" AS "Цена/час",
  t."rating"       AS "Рейтинг",
  t."reviewCount"  AS "Отзывов"
FROM "Tutor" t
JOIN "User" u ON t."userId" = u."id"
WHERE t."pricePerHour" <= 1000
  AND t."rating" > 4.5
ORDER BY t."rating" DESC;

-- ----------------------------------------------------------------
-- ЗАПРОС 3: SELECT с JOIN — отзывы с данными студента и репетитора
-- ----------------------------------------------------------------
SELECT
  r."id"                AS "ID отзыва",
  student."username"    AS "Студент",
  tutor_u."username"    AS "Репетитор",
  t."subjects"          AS "Предмет",
  r."rating"            AS "Оценка",
  r."comment"           AS "Комментарий",
  r."createdAt"         AS "Дата"
FROM "Review" r
JOIN "User"  student  ON r."studentId" = student."id"
JOIN "Tutor" t        ON r."tutorId"   = t."id"
JOIN "User"  tutor_u  ON t."userId"    = tutor_u."id"
ORDER BY r."createdAt" DESC;

-- ----------------------------------------------------------------
-- ЗАПРОС 4: UPDATE — обновление данных
-- ----------------------------------------------------------------
-- Обновить статус бронирования на COMPLETED
UPDATE "Booking"
SET "status" = 'COMPLETED'
WHERE "status" = 'CONFIRMED'
  AND "date" < NOW();

-- Пересчитать рейтинг репетитора после новых отзывов
UPDATE "Tutor" t
SET
  "rating"      = sub.avg_rating,
  "reviewCount" = sub.cnt
FROM (
  SELECT "tutorId", ROUND(AVG("rating")::numeric, 1) AS avg_rating, COUNT(*) AS cnt
  FROM "Review"
  GROUP BY "tutorId"
) sub
WHERE t."id" = sub."tutorId";

-- ----------------------------------------------------------------
-- ЗАПРОС 5: DELETE — удаление данных
-- ----------------------------------------------------------------
-- Удалить отменённые бронирования старше 30 дней
DELETE FROM "Booking"
WHERE "status" = 'CANCELED'
  AND "createdAt" < NOW() - INTERVAL '30 days';

-- Удалить сообщения чата старше 90 дней
DELETE FROM "ChatMessage"
WHERE "timestamp" < NOW() - INTERVAL '90 days';

-- ================================================================
-- ЧАСТЬ 3: ДОПОЛНИТЕЛЬНЫЕ ЗАПРОСЫ (для отчёта)
-- ================================================================

-- Топ-5 репетиторов по рейтингу
SELECT u."username", t."subjects", t."rating", t."reviewCount"
FROM "Tutor" t JOIN "User" u ON t."userId" = u."id"
ORDER BY t."rating" DESC LIMIT 5;

-- Количество пользователей по ролям
SELECT "role", COUNT(*) AS "Количество"
FROM "User"
GROUP BY "role"
ORDER BY "Количество" DESC;

-- Все бронирования конкретного студента (JOIN 3 таблиц)
SELECT
  b."id",
  b."date",
  b."status",
  tu."username" AS "Репетитор",
  t."subjects"  AS "Предмет",
  t."pricePerHour"
FROM "Booking" b
JOIN "Tutor" t  ON b."tutorId"   = t."id"
JOIN "User"  tu ON t."userId"    = tu."id"
JOIN "User"  s  ON b."studentId" = s."id"
WHERE s."email" = 'student@edumatch.ru'
ORDER BY b."date" DESC;
