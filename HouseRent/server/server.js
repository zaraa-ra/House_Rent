import "dotenv/config";
import app from "./app.js";
import { connectDatabase } from "./config/connect.js";

const PORT = process.env.PORT ?? 8000;

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is not set. Copy .env.example to .env first.");
  process.exit(1);
}

try {
  await connectDatabase(process.env.MONGO_URI);
  console.log("MongoDB connected");
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
} catch (error) {
  console.error("Could not start the server:", error.message);
  process.exit(1);
}
