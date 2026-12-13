import mongoose from "mongoose";
const clinicSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  phone: String,
  email: String,
  address: String,
  code: { type: String, unique: true, sparse: true },
}, { timestamps: true });
export default mongoose.model("Clinic", clinicSchema);
