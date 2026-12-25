import multer from "multer";
import { HttpError } from "./errors.js";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

// Files stay in memory here; config/imageStore.js decides where they are kept.
export const uploadImages = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 3 * 1024 * 1024, files: 5 },
  fileFilter: (_req, file, done) =>
    ALLOWED.includes(file.mimetype) ? done(null, true) : done(new HttpError(400, "Only JPG, PNG or WebP images are allowed")),
}).array("images", 5);
