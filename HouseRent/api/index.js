// Entry point on Vercel. Locally, server/server.js is used instead.
import app from "../server/app.js";
import { connectDatabase } from "../server/config/connect.js";
import { seedWhenEmpty } from "../server/demoData.js";

let ready; // kept between requests, so the database is connected only once

async function prepare() {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not set");
  await connectDatabase(process.env.MONGO_URI ?? process.env.MONGODB_URI);
  if (process.env.DEMO_PASSWORD) await seedWhenEmpty(process.env.DEMO_PASSWORD);
}

export default async function handler(req, res) {
  try {
    ready ??= prepare();
    await ready;
  } catch (error) {
    ready = undefined; // try again on the next request
    console.error("Startup failed:", error.message);
    res.statusCode = 503;
    res.setHeader("Content-Type", "application/json");
    return res.end(JSON.stringify({ message: "The database is not ready. Check the settings and logs on Vercel" }));
  }
  return app(req, res);
}
