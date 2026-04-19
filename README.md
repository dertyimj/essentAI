# essentAI — Когнитивный Архитектор

Интеллектуальная платформа для трансформации сырых данных в структурированные знания.

## Как запустить локально (localhost)

### 1. Подготовка
Убедитесь, что у вас установлена **Node.js** (версия 18 или выше).

### 2. Установка
```bash
git clone <URL_ВАШЕГО_РЕПОЗИТОРИЯ>
cd <ПАПКА_ПРОЕКТА>
npm install
```

### 3. Настройка окружения
Создайте файл `.env` в корне проекта на основе `.env.example`:
```bash
cp .env.example .env
```

Заполните следующие поля в `.env`:
*   **GEMINI_API_KEY**: Получите в [Google AI Studio](https://aistudio.google.com/app/apikey).
*   **GOOGLE_CLIENT_ID** и **GOOGLE_CLIENT_SECRET**:
    1. Перейдите в [Google Cloud Console](https://console.cloud.google.com/).
    2. Создайте проект.
    3. В разделе "APIs & Services" -> "Credentials" создайте "OAuth 2.0 Client ID".
    4. Тип: "Web application".
    5. **Authorized redirect URIs**: Добавьте `http://localhost:3000/api/auth/callback`.
*   **JWT_SECRET**: Придумайте любую длинную случайную строку.

### 4. Запуск
```bash
# Режим разработки
npm run dev

# Продакшн сборка и запуск
npm run build
npm start
```

Приложение будет доступно по адресу: `http://localhost:3000`

## Структура проекта
*   `server.ts` — Express сервер с интеграцией API Gemini и Google OAuth.
*   `src/` — Frontend на React + Vite + Tailwind.
*   `database.sqlite` — Локальная база данных (создается автоматически при первом запуске).

## Деплой на хостинг
При выгрузке на реальный хостинг (например, VPS, Heroku, или Cloud Run):
1.  Измените `APP_URL` в настройках хостинга на ваш реальный домен.
2.  Добавьте ваш домен в список **Authorized redirect URIs** в Google Cloud Console.
3.  Убедитесь, что все переменные окружения прописаны в панели управления хостинга.

---
Создано с любовью в AI Studio.
