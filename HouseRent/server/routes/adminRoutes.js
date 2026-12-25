import { Router } from "express";
import {
  getStats, listBookings, listProperties, listUsers, setOwnerApproval,
} from "../controllers/adminController.js";
import { requireAuth, requireRole } from "../middlewares/auth.js";

const router = Router();
router.use(requireAuth, requireRole("admin"));

router.get("/stats", getStats);
router.get("/users", listUsers);
router.patch("/owners/:id/approval", setOwnerApproval);
router.get("/properties", listProperties);
router.get("/bookings", listBookings);

export default router;
