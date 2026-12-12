import app from "./app.js";
import { env } from "./config/env.js";
import { prisma } from "./lib/prisma.js";

const server = app.listen(env.PORT, () => {
  console.log(
    `HIMS API running on http://localhost:${env.PORT}`
  );

  console.log(`Environment: ${env.NODE_ENV}`);
});

// Graceful shutdown
let isShuttingDown = false;

const shutdown = (signal: string): void => {

  console.log("Shutdown handler triggered:", signal);

  if (isShuttingDown) return;

  isShuttingDown = true;

  console.log(`${signal} received. Shutting down...`);

  // Force-close connections if shutdown takes too long.
  const forceShutdownTimer = setTimeout(() => {
    console.error("Shutdown timeout. Closing active connections.");
    server.closeAllConnections();
  }, 10_000);

  forceShutdownTimer.unref();

  server.close(async (error) => {
    if (error) {
      console.error("HTTP server shutdown error:", error);
      process.exitCode = 1;
    } else {
      console.log("HTTP server closed.");
    }

    try {
      await prisma.$disconnect();
      console.log("Prisma disconnected.");
    } catch (disconnectError) {
      console.error("Database shutdown error:", disconnectError);
      process.exitCode = 1;
    } finally {
      clearTimeout(forceShutdownTimer);
    }
  });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
