import mongoose from "mongoose";

// Only used on Vercel, where files on disk are not kept between requests.
const imageSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  contentType: { type: String, required: true },
  data: { type: Buffer, required: true },
});

export default mongoose.model("Image", imageSchema);
