const express    = require("express");
const cors       = require("cors");
const helmet     = require("helmet");
const morgan     = require("morgan");
const http       = require("http");
const { Server } = require("socket.io");
require("dotenv").config();

const app    = express();
const server = http.createServer(app);
const io     = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || "*", methods: ["GET", "POST"] }
});

// ─── MIDDLEWARE ───────────────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "*", credentials: true }));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

// Make io accessible in all controllers
app.set("io", io);

// ─── ROUTES ───────────────────────────────────────────────────────────────────
app.use("/api/auth",           require("./routes/auth.routes"));
app.use("/api/colleges",       require("./routes/college.routes"));
app.use("/api/students",       require("./routes/student.routes"));
app.use("/api/faculty",        require("./routes/faculty.routes"));
app.use("/api/companies",      require("./routes/company.routes"));
app.use("/api/internships",    require("./routes/internship.routes"));
app.use("/api/applications",   require("./routes/application.routes"));
app.use("/api/certificates",   require("./routes/certificate.routes"));
app.use("/api/notifications",  require("./routes/notification.routes"));
app.use("/api/calendar",       require("./routes/calendar.routes"));
app.use("/api/admin",          require("./routes/admin.routes"));

// ─── HEALTH CHECK ─────────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({
    status: "✅ InternTrack API is running",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
    endpoints: [
      "POST /api/auth/register",
      "POST /api/auth/login",
      "GET  /api/internships",
      "POST /api/internships/:id/apply",
      "GET  /api/students/profile",
      "GET  /api/applications",
      "GET  /api/colleges",
    ]
  });
});

// ─── 404 HANDLER ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
});

// ─── ERROR HANDLER ────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error("❌ Error:", err.stack);
  res.status(err.status || 500).json({
    error: err.message || "Internal server error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack })
  });
});

// ─── SOCKET.IO ────────────────────────────────────────────────────────────────
io.on("connection", socket => {
  console.log("🔌 Client connected:", socket.id);

  // Student/faculty/company joins their personal room for targeted notifications
  socket.on("join", userId => {
    socket.join(`user_${userId}`);
    console.log(`👤 User ${userId} joined room`);
  });

  socket.on("disconnect", () => {
    console.log("🔌 Client disconnected:", socket.id);
  });
});

// Helper: emit notification to a specific user
global.notify = (io, userId, data) => {
  io.to(`user_${userId}`).emit("notification", data);
};

// ─── START ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`\n🚀 InternTrack API running → http://localhost:${PORT}`);
  console.log(`📦 Environment: ${process.env.NODE_ENV || "development"}\n`);
});
