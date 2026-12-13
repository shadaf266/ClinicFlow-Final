import mongoose from "mongoose";

const followUpSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
    clinic: { type: mongoose.Schema.Types.ObjectId, ref: "Clinic", index: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    prescription: { type: mongoose.Schema.Types.ObjectId, ref: "Prescription" },
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment" },
    followUpDate: { type: Date, required: true },
    reason: { type: String, required: true, trim: true },
    notes: { type: String, trim: true },
    status: {
      type: String,
      enum: ["pending", "completed", "cancelled"],
      default: "pending",
    },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

followUpSchema.index({ status: 1, followUpDate: 1 });
followUpSchema.index({ patient: 1 });

export default mongoose.model("FollowUp", followUpSchema);