import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  appointmentDate: { type: Date, required: true },
  durationMinutes: { type: Number, default: 30, min: 5, max: 240 },
  reason: { type: String, trim: true },
  notes: { type: String, trim: true },
  status: { type: String, enum: ["scheduled", "confirmed", "checked-in", "completed", "cancelled", "no-show"], default: "scheduled" },
  clinic: { type: mongoose.Schema.Types.ObjectId, ref: "Clinic", index: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });
appointmentSchema.index({ doctor: 1, appointmentDate: 1 });
export default mongoose.model("Appointment", appointmentSchema);
