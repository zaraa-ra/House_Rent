import User from "../models/User.js";
import { signToken } from "../middlewares/auth.js";
import { HttpError } from "../middlewares/errors.js";

export async function register(req, res) {
  const { name, email, phone, password, role = "renter" } = req.body ?? {};

  // "admin" cannot be chosen here: admins are only created by the seed script.
  if (!["renter", "owner"].includes(role)) throw new HttpError(400, "Role must be renter or owner");
  if (typeof password !== "string" || password.length < 8) {
    throw new HttpError(400, "Password must be at least 8 characters");
  }
  // bcrypt only reads the first 72 bytes, so longer input would be cut silently.
  if (Buffer.byteLength(password) > 72) throw new HttpError(400, "Password is too long");

  const user = await User.create({ name, email, phone, password, role, isApproved: role !== "owner" });
  res.status(201).json({ token: signToken(user), user });
}

export async function login(req, res) {
  const { email, password } = req.body ?? {};
  if (typeof email !== "string" || typeof password !== "string") {
    throw new HttpError(400, "Email and password are required");
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  // Same message for both cases, so the form does not reveal which emails exist.
  if (!user || !(await user.checkPassword(password))) throw new HttpError(401, "Email or password is incorrect");
  res.json({ token: signToken(user), user });
}

export function getProfile(req, res) {
  res.json({ user: req.user });
}
