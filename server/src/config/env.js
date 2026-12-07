const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const isProduction = process.env.NODE_ENV === "production";
const jwtSecret = process.env.JWT_SECRET || (isProduction ? "" : "smart-library-dev-secret-change-in-env");
const mongoUri = (
  process.env.MONGO_URI ||
  process.env.MONGODB_URL ||
  process.env.MONGODB_URI ||
  ""
).trim();

if (!jwtSecret) {
  throw new Error("JWT_SECRET must be set in production.");
}

if (!process.env.JWT_SECRET) {
  console.warn("[env] JWT_SECRET is not set; using temporary development fallback secret.");
}

module.exports = {
  port: Number(process.env.PORT) || 5000,
  mongoUri,
  mongoDbName: (process.env.MONGO_DB_NAME || "smart-library").trim(),
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  isProduction,
};
