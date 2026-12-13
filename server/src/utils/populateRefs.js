import mongoose from "mongoose";
import "../models/User.js"; // registers User so populate("doctor") works

// Adjust to match the field names in Aayushi's Patient model
const PATIENT_FIELDS = "name fullName phone";

export default function populateRefs(query) {
  query.populate("doctor", "name role");
  if (mongoose.models.Patient) query.populate("patient", PATIENT_FIELDS);
  return query;
}
