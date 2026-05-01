import app from "./app";
import { env } from "./config/env";
import { redis } from "./config/redis";
import { prisma } from "@taskflow/db";

async function main() {
  // Connect Redis lazily
  await redis.connect().catch(console.error);

  const server = app.listen(env.PORT, () => {
    console.log(`✅ API server running on http://localhost:${env.PORT}`);
    console.log(`📖 Swagger docs at  http://localhost:${env.PORT}/api/docs`);
    console.log(`🌍 Environment: ${env.NODE_ENV}`);
  });

  // ─── Graceful shutdown ───────────────────────────────────────────────────────
  const shutdown = async (signal: string) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await prisma.$disconnect();
      await redis.quit();
      console.log("👋 Server shut down cleanly.");
      process.exit(0);
    });
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));

  // Unhandled rejections — log and exit (let the process manager restart)
  process.on("unhandledRejection", (reason) => {
    console.error("Unhandled rejection:", reason);
    process.exit(1);
  });
}

main();