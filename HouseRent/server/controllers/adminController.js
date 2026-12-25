import Booking from "../models/Booking.js";
import Property from "../models/Property.js";
import User from "../models/User.js";
import { HttpError } from "../middlewares/errors.js";

// Turns [{ _id: "renter", count: 3 }] into { renter: 3 }.
const toMap = (rows) => Object.fromEntries(rows.map((r) => [r._id, r.count]));
const countBy = (Model, field) => Model.aggregate([{ $group: { _id: `$${field}`, count: { $sum: 1 } } }]);

export async function getStats(_req, res) {
  const [users, properties, bookings, cities, waitingOwners] = await Promise.all([
    countBy(User, "role"),
    countBy(Property, "status"),
    countBy(Booking, "status"),
    Property.aggregate([
      { $match: { status: { $ne: "hidden" } } },
      { $group: { _id: "$city", listings: { $sum: 1 }, averageRent: { $avg: "$rentPerMonth" } } },
      { $sort: { listings: -1, _id: 1 } },
      { $limit: 5 },
      { $project: { _id: 0, city: "$_id", listings: 1, averageRent: { $round: ["$averageRent", 0] } } },
    ]),
    User.countDocuments({ role: "owner", isApproved: false }),
  ]);
  res.json({ users: toMap(users), properties: toMap(properties), bookings: toMap(bookings), cities, waitingOwners });
}

export async function listUsers(_req, res) {
  res.json({ users: await User.find().sort({ createdAt: -1 }) });
}

export async function setOwnerApproval(req, res) {
  const { isApproved } = req.body ?? {};
  if (typeof isApproved !== "boolean") throw new HttpError(400, "isApproved must be true or false");

  const owner = await User.findOneAndUpdate({ _id: req.params.id, role: "owner" }, { isApproved }, { returnDocument: "after" });
  if (!owner) throw new HttpError(404, "Owner not found");

  // Listings follow the approval: hidden when revoked, visible again when restored.
  const [from, to] = isApproved ? ["hidden", "available"] : ["available", "hidden"];
  await Property.updateMany({ owner: owner._id, status: from }, { status: to });
  res.json({ user: owner });
}

export async function listProperties(_req, res) {
  res.json({ properties: await Property.find().sort({ createdAt: -1 }).populate("owner", "name email").lean() });
}

export async function listBookings(_req, res) {
  const bookings = await Booking.find()
    .sort({ createdAt: -1 })
    .populate("property", "title city")
    .populate("renter", "name email")
    .populate("owner", "name email");
  res.json({ bookings });
}
