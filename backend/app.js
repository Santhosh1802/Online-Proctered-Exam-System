// Module imports
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const bodyParser = require("body-parser");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");

// dotenv configuration
dotenv.config();

const requiredEnvVars = ["DBURL", "JWT_SECRET"];
const missingEnvVars = requiredEnvVars.filter((key) => !process.env[key]);
if (missingEnvVars.length > 0) {
  console.error(
    `Missing required environment variables: ${missingEnvVars.join(", ")}`
  );
  process.exit(1);
}

// Routes imports
const userRoutes = require("./routes/User");
const adminRoutes = require("./routes/Admin");
const teacherRoutes = require("./routes/Teacher");
const studentRoutes = require("./routes/Student");

const app = express();
app.set("trust proxy", 1);

const allowedOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const normalizedOrigin = origin.replace(/\/+$/, "");
      if (allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);

app.use(cookieParser());
app.use(bodyParser.json({ limit: "50mb" }));
app.use(bodyParser.urlencoded({ limit: "50mb", extended: true }));

app.get("/", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "AI Powered Online Assessment Proctoring System API",
  });
});

app.get("/health", (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({
    status: dbReady ? "ok" : "degraded",
    dbConnected: dbReady,
  });
});

app.use(userRoutes);
app.use(adminRoutes);
app.use(teacherRoutes);
app.use(studentRoutes);

app.use((err, req, res, next) => {
  if (err && err.message && err.message.startsWith("CORS blocked")) {
    return res.status(403).json({ error: err.message });
  }
  console.error("Unhandled server error:", err);
  return res.status(500).json({ error: "Internal Server Error" });
});

const port = process.env.PORT || 5000;

mongoose
  .connect(process.env.DBURL)
  .then(() => {
    console.log("Connected to DB");
    app.listen(port, () => {
      console.log(`Server Started at ${port}`);
    });
  })
  .catch((err) => {
    console.error("Error Connecting to DB:", err.message);
    process.exit(1);
  });
