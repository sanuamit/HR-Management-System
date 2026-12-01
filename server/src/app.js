
const express = require("express");
const cors = require("cors");

const app = express();

// Allowed frontend URLs
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
  "http://10.93.49.176:5173",

  // Main Vercel deployment
  "https://hr-management-system-jade.vercel.app",

  // Latest Vercel deployment
  "https://hr-management-system-llnq5kgrj-sanuamits-projects.vercel.app",

  // Environment variable
  process.env.CLIENT_URL,
].filter(Boolean);

// Check allowed origins
const isAllowedOrigin = (origin) => {
  if (!origin) return true;

  // Exact URL matches
  if (allowedOrigins.includes(origin)) {
    return true;
  }

  // Allow deployment URLs belonging to your Vercel project
  try {
    const url = new URL(origin);

    return (
      url.protocol === "https:" &&
      (
        url.hostname === "hr-management-system.vercel.app" ||
        /^hr-management-system-[a-z0-9-]+-sanuamits-projects\.vercel\.app$/.test(
          url.hostname
        )
      )
    );
  } catch {
    return false;
  }
};

// CORS configuration
app.use(
  cors({
    origin: (origin, callback) => {
      if (isAllowedOrigin(origin)) {
        return callback(null, true);
      }

      console.error("CORS blocked origin:", origin);

      return callback(new Error("CORS blocked origin"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Handle JSON requests
app.use(express.json({ limit: "1mb" }));

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "ok",
    message: "HR Management API is healthy",
  });
});

// API routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/employees", require("./routes/employees"));
app.use("/api/departments", require("./routes/departments"));
app.use("/api/attendance", require("./routes/attendance"));
app.use("/api/leaves", require("./routes/leaves"));
app.use("/api/payroll", require("./routes/payroll"));
app.use("/api/dashboard", require("./routes/dashboard"));

// Unknown API route
app.use("/api", (req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("API Error:", err.message);

  if (err.message === "CORS blocked origin") {
    return res.status(403).json({
      success: false,
      message: "Origin not allowed by CORS",
    });
  }

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});

module.exports = app;
