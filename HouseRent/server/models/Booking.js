import mongoose from "mongoose";

export const BOOKING_STATUS = ["pending", "approved", "rejected", "cancelled", "completed"];

const bookingSchema = new mongoose.Schema(
  {
    property: { type: mongoose.Schema.Types.ObjectId, ref: "Property", required: true },
    renter: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    // Stored on the booking too, so an owner's inbox needs no join to filter.
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    startDate: { type: Date, required: [true, "Start date is required"] },
    months: { type: Number, required: true, min: [1, "Minimum stay is 1 month"], max: [36, "Maximum stay is 36 months"] },
    // The rent is copied here so later price changes do not alter old bookings.
    rentPerMonth: { type: Number, required: true },
    message: { type: String, trim: true, maxlength: 500, default: "" },
    status: { type: String, enum: BOOKING_STATUS, default: "pending" },
  },
  { timestamps: true, toJSON: { virtuals: true } }
);

bookingSchema.virtual("totalRent").get(function totalRent() {
  return this.rentPerMonth * this.months;
});

// The database itself refuses a second pending request for the same property.
bookingSchema.index(
  { property: 1, renter: 1 },
  { unique: true, partialFilterExpression: { status: "pending" } }
);
bookingSchema.index({ owner: 1, createdAt: -1 });
bookingSchema.index({ renter: 1, createdAt: -1 });

export default mongoose.model("Booking", bookingSchema);
