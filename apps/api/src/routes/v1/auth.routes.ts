import { Router } from "express";
import type { Router as ExpressRouter } from "express";
import { AuthController } from "../../controllers/auth.controller";
import { validate } from "../../middlewares/validate";
import { authenticate } from "../../middlewares/auth";
import {
  RegisterSchema,
  LoginSchema,
  RefreshSchema,
} from "@taskflow/types";

const router: ExpressRouter = Router();

/**
 * @swagger
 * /auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a new user
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name:
 *                 type: string
 *                 example: Atharva Mutkule
 *               email:
 *                 type: string
 *                 example: atharva@example.com
 *               password:
 *                 type: string
 *                 example: SecurePass1
 *     responses:
 *       201:
 *         description: Account created
 *       409:
 *         description: Email already in use
 *       422:
 *         description: Validation error
 */
router.post("/register", validate(RegisterSchema), AuthController.register);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login and receive JWT tokens
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful, returns accessToken + refreshToken
 *       401:
 *         description: Invalid credentials
 */
router.post("/login", validate(LoginSchema), AuthController.login);

/**
 * @swagger
 * /auth/refresh:
 *   post:
 *     tags: [Auth]
 *     summary: Rotate refresh token and get new access token
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken:
 *                 type: string
 *     responses:
 *       200:
 *         description: New token pair issued
 *       401:
 *         description: Invalid or revoked refresh token
 */
router.post("/refresh", validate(RefreshSchema), AuthController.refresh);

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Logout — revoke refresh token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken:
 *                 type: string
 *     responses:
 *       200:
 *         description: Logged out successfully
 */
router.post("/logout", authenticate, validate(RefreshSchema), AuthController.logout);

/**
 * @swagger
 * /auth/me:
 *   get:
 *     tags: [Auth]
 *     summary: Get current user profile
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile
 *       401:
 *         description: Unauthorized
 */
router.get("/me", authenticate, AuthController.me);

export default router;