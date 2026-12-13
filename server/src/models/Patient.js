import mongoose from "mongoose";

const patientSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  dateOfBirth: Date,
  gender: { type: String, enum: ["female", "male", "other", "prefer-not-to-say"], default: "prefer-not-to-say" },
  phone: { type: String, required: true, trim: true },
  email: { type: String, lowercase: true, trim: true },
  address: { type: String, trim: true },
  emergencyContact: { type: String, trim: true },
  medicalHistory: { type: String, trim: true },
  allergies: { type: String, trim: true },
  clinic: { type: mongoose.Schema.Types.ObjectId, ref: "Clinic", index: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });
patientSchema.index({ name: "text", phone: "text" });
patientSchema.index({ clinic: 1, phone: 1 });
export default mongoose.model("Patient", patientSchema);
