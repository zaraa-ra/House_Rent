import cors from "cors";
import express from "express";
import helmet from "helmet";
import { UPLOAD_DIR, sendStoredImage } from "./config/imageStore.js";
import { errorHandler, notFound } from "./middlewares/errors.js";
import adminRoutes from "./routes/adminRoutes.js";
import ownerRoutes from "./routes/ownerRoutes.js";
import propertyRoutes from "./routes/propertyRoutes.js";
import renterRoutes from "./routes/renterRoutes.js";
import userRoutes from "./routes/userRoutes.js";

// The app is separate from server.js so the tests can use it without a port.
const app = express();
// Vercel sits in front of the app, so the visitor address is in a header.
if (process.env.VERCEL) app.set("trust proxy", 1);

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: process.env.CLIENT_URL ?? "http://localhost:5173" }));
app.use(express.json({ limit: "100kb" }));
app.use("/uploads", express.static(UPLOAD_DIR));
app.get("/uploads/:name", sendStoredImage);

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/users", userRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api/renter", renterRoutes);
app.use("/api/owner", ownerRoutes);
app.use("/api/admin", adminRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
