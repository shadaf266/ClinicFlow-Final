import mongoose from "mongoose";
const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  clinic: { type: mongoose.Schema.Types.ObjectId, ref: "Clinic" },
  title: { type: String, required: true },
  message: String,
  readAt: Date,
  link: String,
}, { timestamps: true });
export default mongoose.model("Notification", notificationSchema);
