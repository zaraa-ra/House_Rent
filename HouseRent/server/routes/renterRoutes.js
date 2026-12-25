import { Router } from "express";
import { cancelBooking, createBooking, listRenterBookings } from "../controllers/bookingController.js";
import { requireAuth, requireRole } from "../middlewares/auth.js";

const router = Router();
router.use(requireAuth, requireRole("renter"));

router.get("/bookings", listRenterBookings);
router.post("/bookings", createBooking);
router.patch("/bookings/:id/cancel", cancelBooking);

export default router;
