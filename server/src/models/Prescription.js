import mongoose from "mongoose";

const medicineSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    dosage: { type: String, required: true, trim: true }, // e.g. "500 mg"
    frequency: { type: String, required: true, trim: true }, // e.g. "Twice daily"
    duration: { type: String, trim: true }, // e.g. "5 days"
    instructions: { type: String, trim: true }, // e.g. "After meals"
  },
  { _id: false }
);

const prescriptionSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
    clinic: { type: mongoose.Schema.Types.ObjectId, ref: "Clinic", index: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment" },
    diagnosis: { type: String, required: true, trim: true },
    medicines: {
      type: [medicineSchema],
      validate: [(v) => v.length > 0, "At least one medicine is required"],
    },
    advice: { type: String, trim: true },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

// Fast "prescription history" lookups for a patient
prescriptionSchema.index({ patient: 1, createdAt: -1 });

export default mongoose.model("Prescription", prescriptionSchema);