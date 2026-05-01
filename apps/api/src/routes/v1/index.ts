import { Router } from "express";
import type { Router as ExpressRouter } from "express";
import authRoutes from "./auth.routes";
import taskRoutes from "./task.routes";
import adminRoutes from "./admin.routes";

const router: ExpressRouter = Router();

router.use("/auth", authRoutes);
router.use("/tasks", taskRoutes);
router.use("/admin", adminRoutes);

// Health check at v1 level
router.get("/health", (_req, res) => {
  res.json({ success: true, message: "API v1 healthy", timestamp: new Date() });
});

export default router;