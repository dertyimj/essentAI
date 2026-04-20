# essentAI — Cognitive Architect

An intelligent platform for transforming raw data into structured knowledge.

## How to run locally (localhost)

### 1. Prerequisites
Ensure you have **Node.js** installed (version 18 or higher)...

### 2. Installation
```bash
git clone <YOUR_REPO_URL>
cd <PROJECT_FOLDER>
npm install
```

### 3. Environment Setup
Create a `.env` file in the root of the project based on `.env.example`:
```bash
cp .env.example .env
```

Fill in the following fields in `.env`:
*   **GEMINI_API_KEY**: Get it at [Google AI Studio](https://aistudio.google.com/app/apikey).
*   **GOOGLE_CLIENT_ID** and **GOOGLE_CLIENT_SECRET**:
    1. Go to [Google Cloud Console](https://console.cloud.google.com/).
    2. Create a project.
    3. Under "APIs & Services" -> "Credentials", create an "OAuth 2.0 Client ID".
    4. Type: "Web application".
    5. **Authorized redirect URIs**: Add `http://localhost:3000/api/auth/callback`.
*   **JWT_SECRET**: Use any long random string.

### 4. Running
```bash
# Development mode
npm run dev

# Production build and start
npm run build
npm start
```

The app will be available at: `http://localhost:3000`

## Project Structure
*   `server.ts` — Express server integrating Gemini AI API and Google OAuth.
*   `src/` — React frontend + Vite + Tailwind.
*   `database.sqlite` — Local SQLite database (created automatically on first run).

## Deployment
When deploying to a live host (e.g., VPS, Heroku, or Cloud Run):
1.  Change `APP_URL` to your real domain.
2.  Add your domain to the **Authorized redirect URIs** list in the Google Cloud Console.
3.  Ensure all environment variables are set in your hosting provider's dashboard.

---
Built with love in AI Studio.
