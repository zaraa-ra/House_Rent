import mongoose from "mongoose";
import bcrypt from "bcryptjs";

export const ROLES = ["renter", "owner", "admin"];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true, maxlength: 80 },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Email address is not valid"],
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
      match: [/^\+?[0-9]{8,15}$/, "Phone number must contain 8 to 15 digits"],
    },
    // select:false keeps the hash out of every query unless it is asked for.
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, default: "renter" },
    // Owners must be approved by an admin before they can publish properties.
    isApproved: { type: Boolean, default: true },
  },
  { timestamps: true }
);

userSchema.pre("save", async function hashPassword() {
  if (this.isModified("password")) this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.checkPassword = function checkPassword(plainText) {
  return bcrypt.compare(plainText, this.password);
};

userSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model("User", userSchema);
