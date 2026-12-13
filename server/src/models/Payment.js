import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
  appointment: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment" },
  amount: { type: Number, required: true, min: 0 },
  method: { type: String, enum: ["cash", "upi", "card", "other"], default: "cash" },
  status: { type: String, enum: ["paid", "pending", "refunded"], default: "paid" },
  description: { type: String, trim: true, default: "Consultation fee" },
  invoiceNumber: { type: String, unique: true, sparse: true },
  clinic: { type: mongoose.Schema.Types.ObjectId, ref: "Clinic", index: true },
  recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });
export default mongoose.model("Payment", paymentSchema);
