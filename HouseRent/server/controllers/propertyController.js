import mongoose from "mongoose";
import { removeImages, saveImages } from "../config/imageStore.js";
import Booking from "../models/Booking.js";
import Property from "../models/Property.js";
import { HttpError } from "../middlewares/errors.js";

const PAGE_SIZE = 9;
const SORTS = {
  newest: { createdAt: -1 },
  price_asc: { rentPerMonth: 1, _id: 1 },
  price_desc: { rentPerMonth: -1, _id: 1 },
};
const EDITABLE = [
  "title", "description", "type", "city", "address",
  "rentPerMonth", "bedrooms", "bathrooms", "furnishing", "amenities",
];

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function readFields(body = {}) {
  const fields = {};
  for (const key of EDITABLE) if (body[key] !== undefined) fields[key] = body[key];
  // Forms send amenities as one comma-separated string.
  if (typeof fields.amenities === "string") {
    fields.amenities = fields.amenities.split(",").map((a) => a.trim()).filter(Boolean);
  }
  return fields;
}

async function findOwnProperty(req) {
  const property = await Property.findOne({ _id: req.params.id, owner: req.user._id });
  if (!property) throw new HttpError(404, "Property not found in your listings");
  return property;
}

// ---------- Public ----------

export async function searchProperties(req, res) {
  const { keyword, type, furnishing, bedrooms, minRent, maxRent, sort } = req.query;
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);

  const filter = { status: "available" };
  if (type) filter.type = type;
  if (furnishing) filter.furnishing = furnishing;
  if (Number(bedrooms)) filter.bedrooms = mongoose.trusted({ $gte: Number(bedrooms) });
  if (Number(minRent) || Number(maxRent)) {
    const range = {};
    if (Number(minRent)) range.$gte = Number(minRent);
    if (Number(maxRent)) range.$lte = Number(maxRent);
    filter.rentPerMonth = mongoose.trusted(range);
  }
  if (keyword) {
    const pattern = new RegExp(escapeRegex(String(keyword)), "i");
    filter.$or = [{ title: pattern }, { city: pattern }, { address: pattern }];
  }

  const [properties, total] = await Promise.all([
    Property.find(filter).sort(SORTS[sort] ?? SORTS.newest).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).lean(),
    Property.countDocuments(filter),
  ]);
  res.json({ properties, total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) });
}

export async function getProperty(req, res) {
  const property = await Property.findById(req.params.id).populate("owner", "name").lean();
  if (!property || property.status === "hidden") throw new HttpError(404, "Property not found");
  res.json({ property });
}

// ---------- Owner ----------

export async function listOwnProperties(req, res) {
  const properties = await Property.find({ owner: req.user._id }).sort({ createdAt: -1 }).lean();
  res.json({ properties });
}

export async function createProperty(req, res) {
  const images = await saveImages(req.files);
  try {
    const property = await Property.create({ ...readFields(req.body), owner: req.user._id, images });
    res.status(201).json({ property });
  } catch (error) {
    await removeImages(images); // do not keep files of a listing that was refused
    throw error;
  }
}

export async function updateProperty(req, res) {
  const uploaded = await saveImages(req.files);
  try {
    const property = await findOwnProperty(req);
    const replaced = uploaded.length ? property.images : [];
    property.set(readFields(req.body));
    if (uploaded.length) property.images = uploaded;
    await property.save();
    await removeImages(replaced);
    res.json({ property });
  } catch (error) {
    await removeImages(uploaded);
    throw error;
  }
}

export async function deleteProperty(req, res) {
  const property = await findOwnProperty(req);
  if (property.status === "booked") throw new HttpError(409, "A booked property cannot be deleted. Release it first");
  await property.deleteOne();
  await Booking.updateMany({ property: property._id, status: "pending" }, { status: "rejected" });
  await removeImages(property.images);
  res.json({ message: "Property deleted" });
}

// Called when a tenant has moved out: the listing goes back on the market.
export async function releaseProperty(req, res) {
  const property = await findOwnProperty(req);
  if (property.status !== "booked") throw new HttpError(409, "This property is not booked");
  await Booking.updateMany({ property: property._id, status: "approved" }, { status: "completed" });
  property.status = "available";
  await property.save();
  res.json({ property });
}
