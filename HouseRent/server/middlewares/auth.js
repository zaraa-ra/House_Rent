import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { HttpError } from "./errors.js";

export function signToken(user) {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN ?? "1d",
  });
}

// Reads "Authorization: Bearer <token>" and loads the user from the database,
// so a changed role or approval takes effect immediately.
export async function requireAuth(req, _res, next) {
  const [scheme, token] = (req.headers.authorization ?? "").split(" ");
  if (scheme !== "Bearer" || !token) throw new HttpError(401, "Please log in first");

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new HttpError(401, "Your session is invalid or has expired");
  }

  const user = await User.findById(payload.id);
  if (!user) throw new HttpError(401, "This account no longer exists");
  req.user = user;
  next();
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!roles.includes(req.user.role)) throw new HttpError(403, "You do not have access to this action");
    next();
  };
}

export function requireApprovedOwner(req, _res, next) {
  if (!req.user.isApproved) throw new HttpError(403, "Your owner account is waiting for admin approval");
  next();
}
