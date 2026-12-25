import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Image from "../models/Image.js";

export const UPLOAD_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "uploads");

const EXTENSIONS = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };
// Photos are saved in the uploads folder, or in MongoDB on Vercel.
const useDatabase = () => Boolean(process.env.VERCEL);

export function saveImages(files = []) {
  return Promise.all(
    files.map(async (file) => {
      // A random name avoids collisions and ignores the name sent by the client.
      const name = crypto.randomUUID() + EXTENSIONS[file.mimetype];
      if (useDatabase()) await Image.create({ name, contentType: file.mimetype, data: file.buffer });
      else await fs.writeFile(path.join(UPLOAD_DIR, name), file.buffer);
      return name;
    })
  );
}

export async function removeImages(names) {
  // The demo-*.png files belong to the seed data and are kept for the next seed.
  const removable = names.filter((n) => !n.startsWith("demo-"));
  if (useDatabase()) {
    for (const name of removable) await Image.deleteOne({ name });
  } else {
    // basename() makes sure nothing outside the uploads folder can be deleted.
    await Promise.all(removable.map((n) => fs.rm(path.join(UPLOAD_DIR, path.basename(n)), { force: true })));
  }
}

// Runs after express.static, so it is only reached when no file was found.
export async function sendStoredImage(req, res, next) {
  const image = useDatabase() && (await Image.findOne({ name: req.params.name }));
  if (!image) return next();
  res.set({ "Content-Type": image.contentType, "Cache-Control": "public, max-age=31536000, immutable" });
  res.send(image.data);
}
