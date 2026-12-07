const path = require("path");
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const env = require("./config/env");
const { getDbMode } = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const bookRoutes = require("./routes/bookRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const reservationRoutes = require("./routes/reservationRoutes");
const uploadRoutes = require("./routes/uploadRoutes");

const app = express();

const configuredOrigins = String(env.clientUrl || "")
  .split(",")
  .map((item) => item.trim())
  .filter(Boolean);

const allowedOrigins = new Set(
  [...configuredOrigins, "http://localhost:5173", "http://localhost:3000"]
    .filter(Boolean)
    .map((origin) => origin.replace(/\/+$/, ""))
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, "");
      if (allowedOrigins.has(normalized) || normalized.endsWith(".vercel.app")) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} is not allowed by CORS.`));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "5mb" }));
app.use(morgan("dev"));

app.use("/uploads", express.static(path.resolve(__dirname, "../uploads")));
app.use("/covers", express.static(path.resolve(__dirname, "../public/covers")));

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "smart-library-api",
    database: getDbMode(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/reservations", reservationRoutes);
app.use("/api/uploads", uploadRoutes);

app.use((_req, res) => {
  res.status(404).json({ message: "API route not found." });
});

app.use((err, _req, res, _next) => {
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ message: "Image must be 3 MB or smaller." });
  }
  const status = err.statusCode || 500;
  res.status(status).json({
    message: err.message || "Internal server error.",
  });
});

module.exports = app;
