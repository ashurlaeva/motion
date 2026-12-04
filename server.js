const express = require("express");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify({ users: [] }, null, 2));
}

function readDB() {
  try { return JSON.parse(fs.readFileSync(DB_FILE, "utf8")); }
  catch { return { users: [] }; }
}
function writeDB(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}
function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    completedLessons: user.completedLessons || [],
    completedProjects: user.completedProjects || [],
    createdAt: user.createdAt
  };
}

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(session({
  name: "motion.sid",
  secret: process.env.SESSION_SECRET || "change-this-secret-before-deployment-motion",
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000
  }
}));
app.use(express.static(path.join(__dirname, "public")));

function requireAuth(req, res, next) {
  if (!req.session.userId) return res.status(401).json({ error: "Please log in to continue." });
  next();
}

app.post("/api/register", async (req, res) => {
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");

  if (name.length < 2) return res.status(400).json({ error: "Name must contain at least 2 characters." });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: "Enter a valid email address." });
  if (password.length < 8) return res.status(400).json({ error: "Password must contain at least 8 characters." });

  const db = readDB();
  if (db.users.some(user => user.email === email)) {
    return res.status(409).json({ error: "An account with this email already exists." });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = {
    id: require("crypto").randomUUID(),
    name, email, passwordHash,
    completedLessons: [],
    completedProjects: [],
    createdAt: new Date().toISOString()
  };
  db.users.push(user);
  writeDB(db);
  req.session.userId = user.id;
  res.status(201).json({ user: publicUser(user) });
});

app.post("/api/login", async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  const db = readDB();
  const user = db.users.find(item => item.email === email);
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: "Incorrect email or password." });
  }
  req.session.userId = user.id;
  res.json({ user: publicUser(user) });
});

app.post("/api/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("motion.sid");
    res.json({ ok: true });
  });
});

app.get("/api/me", requireAuth, (req, res) => {
  const user = readDB().users.find(item => item.id === req.session.userId);
  if (!user) return res.status(401).json({ error: "Account not found." });
  res.json({ user: publicUser(user) });
});

app.post("/api/progress/lesson", requireAuth, (req, res) => {
  const lessonId = String(req.body.lessonId || "");
  if (!lessonId) return res.status(400).json({ error: "Lesson ID is required." });
  const db = readDB();
  const user = db.users.find(item => item.id === req.session.userId);
  if (!user) return res.status(404).json({ error: "Account not found." });
  user.completedLessons ||= [];
  if (!user.completedLessons.includes(lessonId)) user.completedLessons.push(lessonId);
  writeDB(db);
  res.json({ user: publicUser(user) });
});

app.post("/api/progress/project", requireAuth, (req, res) => {
  const projectId = String(req.body.projectId || "");
  if (!projectId) return res.status(400).json({ error: "Project ID is required." });
  const db = readDB();
  const user = db.users.find(item => item.id === req.session.userId);
  if (!user) return res.status(404).json({ error: "Account not found." });
  user.completedProjects ||= [];
  if (!user.completedProjects.includes(projectId)) user.completedProjects.push(projectId);
  writeDB(db);
  res.json({ user: publicUser(user) });
});

app.get("*", (req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

app.listen(PORT, () => {
  console.log(`MOTION is running at http://localhost:${PORT}`);
});