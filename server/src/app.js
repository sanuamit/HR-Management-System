
const express = require("express");
const cors = require("cors");

const app = express();

// ==========================================
// 1. ALLOWED FRONTEND URLS
// ==========================================

const allowedOrigins = [
  // Local development
  "http://localhost:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
  "http://10.93.49.176:5173",

  // Main Vercel domains
  "https://hr-management-system-jade.vercel.app",
  "https://hr-management-system.vercel.app",

  // Environment variable
  process.env.CLIENT_URL,
].filter(Boolean);

// ==========================================
// 2. CHECK FRONTEND ORIGIN
// ==========================================

const isAllowedOrigin = (origin) => {
  // Allow requests without Origin header
  if (!origin) {
    return true;
  }

  // Allow exact URL matches
  if (allowedOrigins.includes(origin)) {
    return true;
  }

  try {
    const url = new URL(origin);

    // Allow only HTTPS deployment URLs
    // belonging to this Vercel project
    const isVercelDeployment =
      url.protocol === "https:" &&
      /^hr-management-system-[a-z0-9-]+-sanuamits-projects\.vercel\.app$/.test(
        url.hostname
      );

    return isVercelDeployment;
  } catch (error) {
    return false;
  }
};

// ==========================================
// 3. CORS CONFIGURATION
// ==========================================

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

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);

// ==========================================
// 4. BODY PARSER
// ==========================================

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// ==========================================
// 5. HEALTH CHECK
// ==========================================

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "ok",
    message: "HR Management API is running",
  });
});

// ==========================================
// 6. API ROUTES
// ==========================================

app.use("/api/auth", require("./routes/auth"));

app.use("/api/employees", require("./routes/employees"));

app.use("/api/departments", require("./routes/departments"));

app.use("/api/attendance", require("./routes/attendance"));

app.use("/api/leaves", require("./routes/leaves"));

app.use("/api/payroll", require("./routes/payroll"));

app.use("/api/dashboard", require("./routes/dashboard"));

// ==========================================
// 7. UNKNOWN API ROUTE
// ==========================================

app.use("/api", (req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

// ==========================================
// 8. GLOBAL ERROR HANDLER
// ==========================================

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

// ==========================================
// 9. EXPORT EXPRESS APP
// ==========================================

module.exports = app;
