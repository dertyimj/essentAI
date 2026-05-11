import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import Database from "better-sqlite3";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";
import fs from "fs";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize SQLite database
const dbPath = process.env.DATABASE_PATH || 'database.sqlite';
const db = new Database(dbPath, { verbose: console.log });
db.pragma('journal_mode = WAL');

// Define Schemas
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE,
    name TEXT,
    avatar_url TEXT,
    nickname TEXT,
    education_level TEXT,
    onboarding_complete INTEGER DEFAULT 0
  );
  
  CREATE TABLE IF NOT EXISTS refinements (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    file_name TEXT,
    time TEXT,
    status TEXT,
    type TEXT,
    flashcards_data TEXT,
    mind_map_data TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`);

const JWT_SECRET = process.env.JWT_SECRET || 'secret_fallback_key_123';

// Helper to authenticate user from standard JWT cookie
const authenticateToken = (req: any, res: any, next: any) => {
  const token = req.cookies.auth_token;
  if (!token) return res.status(401).json({ error: "Access denied. No token provided." });
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    req.user = decoded;
    next();
  } catch (error) {
    res.status(400).json({ error: "Invalid token." });
  }
};

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.set('trust proxy', 1); // Trust first proxy (e.g. Cloud Run, Heroku)
  app.use(express.json({ limit: '50mb' }));
  app.use(cookieParser());

  // Google OAuth Routes
  app.get("/api/auth/url", (req, res) => {
    // Generate Google OAuth URL
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) {
      return res.status(500).json({ error: "GOOGLE_CLIENT_ID missing on server." });
    }
    
    // Check for APP_URL to build redirect uri
    const baseUrl = process.env.APP_URL || `${req.protocol}://${req.headers.host}`;
    const redirectUri = `${baseUrl}/api/auth/callback`;

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      access_type: 'offline',
      prompt: 'consent'
    });
    res.json({ url: `https://accounts.google.com/o/oauth2/v2/auth?${params}` });
  });

  app.get("/api/auth/callback", async (req, res) => {
    const { code } = req.query;
    if (!code) {
      return res.status(400).send("No code provided");
    }

    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const baseUrl = process.env.APP_URL || `${req.protocol}://${req.headers.host}`;
    const redirectUri = `${baseUrl}/api/auth/callback`;

    if (!clientId || !clientSecret) {
      return res.status(500).send("Google OAuth credentials missing on server.");
    }

    try {
      // Exchange code for token
      const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code: code as string,
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: redirectUri,
          grant_type: "authorization_code",
        }),
      });

      const tokenData = await tokenResponse.json();
      if (!tokenData.access_token) {
        throw new Error("Failed to get access token");
      }

      // Fetch user info
      const userResponse = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      });
      const userData = await userResponse.json();

      if (!userData.id) throw new Error("Failed to get generic user ID");

      // Upsert user in db
      const existingUser = db.prepare('SELECT * FROM users WHERE id = ?').get(userData.id) as any;
      if (!existingUser) {
        db.prepare('INSERT INTO users (id, email, name, avatar_url) VALUES (?, ?, ?, ?)').run(
          userData.id, userData.email, userData.name, userData.picture
        );
      } else {
        db.prepare('UPDATE users SET name = ?, avatar_url = COALESCE(avatar_url, ?) WHERE id = ?').run(
          userData.name, userData.picture, userData.id
        );
      }

      // Create local session cookie - Intelligent detection for localhost vs production
      const isSecure = req.secure || req.get('X-Forwarded-Proto') === 'https';
      const sessionToken = jwt.sign({ id: userData.id, email: userData.email }, JWT_SECRET, { expiresIn: '7d' });
      
      res.cookie('auth_token', sessionToken, { 
        httpOnly: true, 
        secure: isSecure, 
        sameSite: isSecure ? 'none' : 'lax', 
        maxAge: 7 * 24 * 60 * 60 * 1000 
      });

      // Send postMessage and close popup
      res.send(`
        <html><body><script>
          if (window.opener) {
            window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS' }, '*');
            window.close();
          } else {
            window.location.href = '/';
          }
        </script>Authentication successful. You can close this window.</body></html>
      `);
    } catch (error: any) {
      console.error("OAuth Error:", error);
      res.status(500).send("Authentication failed.");
    }
  });

  app.get("/api/auth/me", authenticateToken, (req: any, res) => {
    const user = db.prepare('SELECT id, email, name, avatar_url, nickname, education_level, onboarding_complete FROM users WHERE id = ?').get(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ user });
  });

  app.post("/api/auth/logout", (req, res) => {
    const isSecure = req.secure || req.get('X-Forwarded-Proto') === 'https';
    res.clearCookie('auth_token', { 
      httpOnly: true, 
      secure: isSecure, 
      sameSite: isSecure ? 'none' : 'lax' 
    });
    res.json({ success: true });
  });

  app.put("/api/user/profile", authenticateToken, (req: any, res) => {
    const { nickname, education_level, avatar_url } = req.body;
    db.prepare('UPDATE users SET nickname = ?, education_level = ?, avatar_url = ?, onboarding_complete = 1 WHERE id = ?')
      .run(nickname, education_level, avatar_url, req.user.id);
    res.json({ success: true });
  });

  app.get("/api/user/metrics", authenticateToken, (req: any, res) => {
    const userId = req.user.id;
    const totalRefinements = db.prepare('SELECT COUNT(*) as c FROM refinements WHERE user_id = ?').get(userId) as any;
    const flashcardsCount = db.prepare(`SELECT COUNT(*) as c FROM refinements WHERE user_id = ? AND type = 'flashcards'`).get(userId) as any;
    const mindmapsCount = db.prepare(`SELECT COUNT(*) as c FROM refinements WHERE user_id = ? AND type = 'mindmap'`).get(userId) as any;
    const timeSpentRows = db.prepare('SELECT time FROM refinements WHERE user_id = ?').all(userId) as any[];
    // Basic fake mapping: 1 refinement = roughly ~15 minutes saved
    const hoursSaved = (totalRefinements.c * 15) / 60;
    
    res.json({
      totalRefinements: totalRefinements.c,
      flashcardsGenerated: flashcardsCount.c * 10, // Approx 10 cards per set
      mindmapsGenerated: mindmapsCount.c,
      hoursSaved: Math.round(hoursSaved * 10) / 10
    });
  });

  // API Routes
  app.get("/api/refinements", authenticateToken, (req: any, res) => {
    try {
      const rows = db.prepare('SELECT * FROM refinements WHERE user_id = ? ORDER BY time DESC').all(req.user.id) as any[];
      const mapped = rows.map(r => ({
        ...r,
        flashcardsData: r.flashcards_data ? JSON.parse(r.flashcards_data) : undefined,
        mindMapData: r.mind_map_data ? JSON.parse(r.mind_map_data) : undefined
      }));
      res.json(mapped);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post("/api/refinements", authenticateToken, (req: any, res) => {
    try {
      const doc = req.body;
      db.prepare(`
        INSERT INTO refinements (id, user_id, file_name, time, status, type, flashcards_data, mind_map_data)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        doc.id,
        req.user.id,
        doc.fileName,
        doc.time,
        doc.status,
        doc.type,
        doc.flashcardsData ? JSON.stringify(doc.flashcardsData) : null,
        doc.mindMapData ? JSON.stringify(doc.mindMapData) : null
      );
      res.status(201).json(doc);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Serve static files in production or if dist exists
  const distPath = path.join(__dirname, 'dist');
  const isProd = process.env.NODE_ENV === "production";
  
  if (!isProd && !fs.existsSync(distPath)) {
    console.log("[essentAI] Starting Vite middleware (Dev Mode)");
    const vite = await createViteServer({
      server: { 
        middlewareMode: true,
        hmr: false,
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("[essentAI] Serving static files from", distPath);
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[essentAI Server] Running on http://localhost:${PORT}`);
    console.log(`[essentAI Server] Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`[essentAI Server] Static Path: ${distPath}`);
  });
}

startServer();
