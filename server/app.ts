import { createServer } from "http";
import { app } from "./config/express/express.config.js";
import { setupAssociations } from "@/config/associations.js";
import { closeDB, connectDB } from "@/config/database.js";
import { logger } from "@/config/logger.js";
import { env } from "./config/env.js";
import { setupSocketServer } from "@/config/socket/socket.config.js";

const httpServer = createServer(app);
const io = setupSocketServer(httpServer);

const startServer = async (): Promise<void> => {
  try {
    setupAssociations();
    await connectDB();

    app.set("io", io);

    httpServer.listen(env.port, () => {
      logger.info(`🚀 Server running on port ${env.port}`);
      logger.info(`📍 Environment: ${env.nodeEnv}`);
      logger.info(`🔗 API URL: http://localhost:${env.port}/api`);
    });
  } catch (error) {
    logger.error("Failed to start server:", error);
    process.exit(1);
  }
};

process.on("SIGTERM", async () => {
  logger.info("SIGTERM received. Shutting down gracefully...");
  await closeDB();
  process.exit(0);
});

process.on("SIGINT", async () => {
  logger.info("SIGINT received. Shutting down gracefully...");
  await closeDB();
  process.exit(0);
});

startServer();
