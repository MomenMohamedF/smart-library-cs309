const dns = require("dns");
const mongoose = require("mongoose");
const env = require("../config/env");

let dbMode = "uninitialized";

async function connectDatabase() {
  if (!env.mongoUri) {
    dbMode = "local-dev-store";
    console.warn(
      "[db] MONGO_URI / MONGODB_URL is empty. Running with local dev JSON store (server/.dev-users.json).",
    );
    return dbMode;
  }

  const options = {
    dbName: env.mongoDbName,
    serverSelectionTimeoutMS: 8000,
  };

  try {
    await mongoose.connect(env.mongoUri, options);
    dbMode = "mongodb";
    console.log(`[db] Connected to MongoDB (${mongoose.connection.name})`);
    return dbMode;
  } catch (error) {
    if (
      env.mongoUri.startsWith("mongodb+srv://") &&
      /querySrv|ECONNREFUSED|ENOTFOUND/i.test(error.message)
    ) {
      try {
        dns.setServers(["8.8.8.8", "1.1.1.1"]);
        await mongoose.connect(env.mongoUri, options);
        dbMode = "mongodb";
        console.log(`[db] Connected to MongoDB (${mongoose.connection.name})`);
        return dbMode;
      } catch (retryError) {
        error = retryError;
      }
    }

    if (env.isProduction) {
      throw error;
    }

    dbMode = "local-dev-store";
    console.warn(
      `[db] Could not reach MongoDB (${error.message}). Falling back to local dev store for development.`,
    );
    return dbMode;
  }
}

function getDbMode() {
  if (mongoose.connection.readyState === 1) {
    return "mongodb";
  }
  return dbMode;
}

module.exports = {
  connectDatabase,
  getDbMode,
};
