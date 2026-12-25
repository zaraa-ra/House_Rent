import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { getProfile, login, register } from "../controllers/userController.js";
import { requireAuth } from "../middlewares/auth.js";

const router = Router();

// Slows down password guessing: only failed attempts are counted.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  message: { message: "Too many attempts. Please try again in 15 minutes" },
});

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.get("/me", requireAuth, getProfile);

export default router;
