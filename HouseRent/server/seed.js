// Fills the database with demo data. WARNING: it removes existing data first.
// Usage: npm run seed
import "dotenv/config";
import mongoose from "mongoose";
import { connectDatabase } from "./config/connect.js";
import { createDemoData } from "./demoData.js";
import Booking from "./models/Booking.js";
import Property from "./models/Property.js";
import User from "./models/User.js";

await connectDatabase(process.env.MONGO_URI);
await Promise.all([User.deleteMany(), Property.deleteMany(), Booking.deleteMany()]);
await createDemoData();
console.log("Demo data created. Accounts are listed in README.md");
await mongoose.disconnect();
