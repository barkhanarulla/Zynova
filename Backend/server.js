// Backend/server.js
// FIX: Corrected require path for subsectionRoutes (was subSectionRoutes — case mismatch on Linux)
// FIX: Corrected require path for subsectionController same reason

const express = require("express");
const cors = require("cors");
const fileUpload = require("express-fileupload");
require("dotenv").config();

const connectDB = require("./config/database");
const connectCloudinary = require("./config/cloudinary");

const authRoutes       = require("./routes/authRoutes");
const profileRoutes    = require("./routes/profileRoutes");
const categoryRoutes   = require("./routes/categoryRoutes");
const courseRoutes     = require("./routes/courseRoutes");
const sectionRoutes    = require("./routes/sectionRoutes");
const subSectionRoutes = require("./routes/subsectionRoutes");  // FIX: was subSectionRoutes
const paymentRoutes    = require("./routes/paymentRoutes");
const progressRoutes   = require("./routes/progressRoutes");
const ratingRoutes     = require("./routes/ratingRoutes");
const adminRoutes      = require("./routes/adminRoutes");
const errorHandler     = require("./middleware/errorMiddleware");

const app = express();

// ── Middleware ──────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// FIX: Allow both port 3000 (CRA) and 5173 (Vite) so it works regardless of frontend setup
const allowedOrigins = [
  process.env.FRONTEND_URL || "http://localhost:3000",
  "http://localhost:3000",
  "http://localhost:5173",
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile, Postman) or matching origin
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS: origin ${origin} not allowed`));
      }
    },
    credentials: true,
  })
);

app.use(
  fileUpload({
    useTempFiles: true,
    tempFileDir: "/tmp/",
  })
);

// ── Database & Cloud ────────────────────────────────────────
connectDB();
connectCloudinary();

// ── Health check ────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({ success: true, message: "🚀 Zynova API is running!" });
});

// ── API Routes ──────────────────────────────────────────────
app.use("/api/auth",        authRoutes);
app.use("/api/profile",     profileRoutes);
app.use("/api/categories",  categoryRoutes);
app.use("/api/courses",     courseRoutes);
app.use("/api/sections",    sectionRoutes);
app.use("/api/subsections", subSectionRoutes);
app.use("/api/payments",    paymentRoutes);
app.use("/api/progress",    progressRoutes);
app.use("/api/ratings",     ratingRoutes);
app.use("/api/admin",       adminRoutes);

// ── 404 ─────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.path}` });
});

// ── Global error handler ─────────────────────────────────────
app.use(errorHandler);

// ── Start ────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`
  ╔═══════════════════════════════════════════════════════╗
  ║                                                       ║
  ║   🎓  ZYNOVA BACKEND SERVER                           ║
  ║                                                       ║
  ║   URL  : http://localhost:${PORT}                      ║
  ║   Mode : ${(process.env.NODE_ENV || "development").padEnd(11)}                    ║
  ║                                                       ║
  ╚═══════════════════════════════════════════════════════╝
  `);
});

module.exports = app;
