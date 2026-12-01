
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

// Allowed frontend URLs
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
  "http://10.93.49.176:5173",
  "https://hr-management-system-jade.vercel.app",
  process.env.CLIENT_URL,
].filter(Boolean);

// CORS configuration
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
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

// Handle JSON request bodies
app.use(express.json({ limit: "1mb" }));

// Health check (does not require MongoDB)
app.get("/api/health", async (req, res) => {
  res.json({
    status: "ok",
    message: "HR Management API is running",
    database: require("mongoose").connection.readyState === 1
      ? "connected"
      : "not connected",
  });
});

// MongoDB connection middleware
// Connect to MongoDB before processing API requests
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("MongoDB connection error:", error.message);

    return res.status(503).json({
      success: false,
      message: "Database connection unavailable",
    });
  }
});

// Authentication routes
app.use("/api/auth", require("./routes/auth"));

// Employee routes
app.use("/api/employees", require("./routes/employees"));

// Department routes
app.use("/api/departments", require("./routes/departments"));

// Attendance routes
app.use("/api/attendance", require("./routes/attendance"));

// Leave routes
app.use("/api/leaves", require("./routes/leaves"));

// Payroll routes
app.use("/api/payroll", require("./routes/payroll"));

// Dashboard routes
app.use("/api/dashboard", require("./routes/dashboard"));

// Handle unknown API routes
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
