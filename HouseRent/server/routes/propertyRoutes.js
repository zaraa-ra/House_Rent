import { Router } from "express";
import { getProperty, searchProperties } from "../controllers/propertyController.js";

const router = Router();

router.get("/", searchProperties);
router.get("/:id", getProperty);

export default router;
