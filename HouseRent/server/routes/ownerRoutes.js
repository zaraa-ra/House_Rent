import { Router } from "express";
import { decideBooking, listOwnerBookings } from "../controllers/bookingController.js";
import {
  createProperty, deleteProperty, listOwnProperties, releaseProperty, updateProperty,
} from "../controllers/propertyController.js";
import { requireApprovedOwner, requireAuth, requireRole } from "../middlewares/auth.js";
import { uploadImages } from "../middlewares/upload.js";

const router = Router();
router.use(requireAuth, requireRole("owner"));

// Reading is allowed while waiting for approval; every change needs approval.
router.get("/properties", listOwnProperties);
router.get("/bookings", listOwnerBookings);

router.use(requireApprovedOwner);
router.post("/properties", uploadImages, createProperty);
router.put("/properties/:id", uploadImages, updateProperty);
router.delete("/properties/:id", deleteProperty);
router.patch("/properties/:id/release", releaseProperty);
router.patch("/bookings/:id", decideBooking);

export default router;
