const app = require("./app");
const env = require("./config/env");
const { connectDatabase } = require("./config/db");
const { seedDemoBooks } = require("./utils/seedBooks");

async function startServer() {
  await connectDatabase();
  await seedDemoBooks();

  const server = app.listen(env.port, () => {
    console.log(`[server] Smart Library API listening on http://localhost:${env.port}`);
  });

  server.on("error", (error) => {
    if (error.code === "EADDRINUSE") {
      console.error(
        `[server] Port ${env.port} is already in use. Stop the other server process using port ${env.port} and restart.`
      );
      process.exit(1);
    }
    throw error;
  });

  const shutdown = () => {
    server.close(() => process.exit(0));
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

startServer().catch((error) => {
  console.error("[server] Failed to start:", error);
  process.exit(1);
});
