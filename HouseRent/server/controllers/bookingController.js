import Booking from "../models/Booking.js";
import Property from "../models/Property.js";
import { HttpError } from "../middlewares/errors.js";

const PROPERTY_FIELDS = "title city address images status";

// ---------- Renter ----------

export async function createBooking(req, res) {
  const { propertyId, startDate, months, message } = req.body ?? {};
  const property = await Property.findById(propertyId);
  if (!property || property.status === "hidden") throw new HttpError(404, "Property not found");
  if (property.status !== "available") throw new HttpError(409, "This property has already been booked");

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  if (new Date(startDate) < today) throw new HttpError(400, "Start date cannot be in the past");

  const booking = await Booking.create({
    property: property._id,
    renter: req.user._id,
    owner: property.owner,
    startDate,
    months,
    message,
    rentPerMonth: property.rentPerMonth,
  });
  res.status(201).json({ booking });
}

export async function listRenterBookings(req, res) {
  const bookings = await Booking.find({ renter: req.user._id })
    .sort({ createdAt: -1 })
    .populate("property", PROPERTY_FIELDS)
    .populate("owner", "name phone email");

  // The owner's contact details are only shared once the request is approved.
  res.json({
    bookings: bookings.map((b) => {
      const booking = b.toJSON();
      if (booking.owner && booking.status !== "approved") {
        booking.owner = { _id: booking.owner._id, name: booking.owner.name };
      }
      return booking;
    }),
  });
}

export async function cancelBooking(req, res) {
  const booking = await Booking.findOneAndUpdate(
    { _id: req.params.id, renter: req.user._id, status: "pending" },
    { status: "cancelled" },
    { returnDocument: "after" }
  );
  if (!booking) throw new HttpError(409, "Only your own pending requests can be cancelled");
  res.json({ booking });
}

// ---------- Owner ----------

export async function listOwnerBookings(req, res) {
  const bookings = await Booking.find({ owner: req.user._id })
    .sort({ createdAt: -1 })
    .populate("property", PROPERTY_FIELDS)
    .populate("renter", "name phone email");
  res.json({ bookings });
}

export async function decideBooking(req, res) {
  const { status } = req.body ?? {};
  if (!["approved", "rejected"].includes(status)) throw new HttpError(400, "Status must be approved or rejected");

  const mine = { _id: req.params.id, owner: req.user._id, status: "pending" };
  const pending = await Booking.findOne(mine);
  if (!pending) throw new HttpError(409, "Only pending requests for your properties can be decided");

  if (status === "approved") {
    // The status condition makes this atomic: if two requests are approved at
    // the same moment, only one of them finds the property still available.
    const reserved = await Property.findOneAndUpdate(
      { _id: pending.property, status: "available" },
      { status: "booked" }
    );
    if (!reserved) throw new HttpError(409, "This property has already been booked");
  }

  const booking = await Booking.findOneAndUpdate(mine, { status }, { returnDocument: "after" });
  if (!booking) {
    // The renter cancelled in between, so give the property back.
    if (status === "approved") await Property.updateOne({ _id: pending.property }, { status: "available" });
    throw new HttpError(409, "This request was just cancelled by the renter");
  }

  if (status === "approved") {
    await Booking.updateMany({ property: booking.property, status: "pending" }, { status: "rejected" });
  }
  res.json({ booking });
}
