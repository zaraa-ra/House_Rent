import mongoose from "mongoose";

export const PROPERTY_TYPES = ["house", "apartment", "room", "villa"];
export const FURNISHING = ["furnished", "semi-furnished", "unfurnished"];
// hidden = the owner's approval was revoked, so the listing is off the market.
export const PROPERTY_STATUS = ["available", "booked", "hidden"];

const propertySchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: [true, "Title is required"], trim: true, maxlength: 100 },
    description: { type: String, required: [true, "Description is required"], trim: true, maxlength: 1500 },
    type: { type: String, enum: PROPERTY_TYPES, required: [true, "Property type is required"] },
    city: { type: String, required: [true, "City is required"], trim: true },
    address: { type: String, required: [true, "Address is required"], trim: true },
    rentPerMonth: { type: Number, required: [true, "Monthly rent is required"], min: [1, "Monthly rent must be above zero"] },
    bedrooms: { type: Number, default: 1, min: 0, max: 20 },
    bathrooms: { type: Number, default: 1, min: 0, max: 20 },
    furnishing: { type: String, enum: FURNISHING, default: "unfurnished" },
    amenities: { type: [String], default: [] },
    images: { type: [String], default: [] },
    status: { type: String, enum: PROPERTY_STATUS, default: "available" },
  },
  { timestamps: true }
);

// Supports the public search: equality fields first, then the range field.
propertySchema.index({ status: 1, type: 1, rentPerMonth: 1 });
propertySchema.index({ owner: 1, createdAt: -1 });

export default mongoose.model("Property", propertySchema);
