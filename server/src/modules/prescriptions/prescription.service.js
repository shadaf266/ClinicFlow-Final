import mongoose from "mongoose";
import Prescription from "../../models/Prescription.js";
import Appointment from "../../models/Appointment.js";
import ApiError from "../../utils/ApiError.js";
import assertValidId from "../../utils/assertValidId.js";
import populateRefs from "../../utils/populateRefs.js";
import { createFollowUp, parseFutureDate } from "../followups/followup.service.js";

export const createPrescription = async (data, user) => {
  const { patient, appointment, diagnosis, medicines, advice, notes, followUpDate } = data;

  assertValidId(patient, "patient");
  if (appointment) assertValidId(appointment, "appointment");

  if (!diagnosis?.trim()) {
    throw new ApiError(400, "Diagnosis is required");
  }
  if (!Array.isArray(medicines) || medicines.length === 0) {
    throw new ApiError(400, "At least one medicine is required");
  }

  const cleanMedicines = medicines.map((m, i) => {
    if (!m.name?.trim() || !m.dosage?.trim() || !m.frequency?.trim()) {
      throw new ApiError(400, `Medicine ${i + 1}: name, dosage and frequency are required`);
    }
    return {
      name: m.name.trim(),
      dosage: m.dosage.trim(),
      frequency: m.frequency.trim(),
      duration: m.duration?.trim(),
      instructions: m.instructions?.trim(),
    };
  });

  // Validate the follow-up date before saving anything
  const followUpAt = followUpDate ? parseFutureDate(followUpDate) : null;

  if (mongoose.models.Patient) {
    const patientExists = await mongoose.models.Patient.exists({ _id: patient, ...(user.clinic ? { clinic: user.clinic } : {}) });
    if (!patientExists) throw new ApiError(404, "Patient not found");
  }
  if (appointment) {
    const appointmentRecord = await Appointment.findOne({ _id: appointment, patient, ...(user.clinic ? { clinic: user.clinic } : {}) });
    if (!appointmentRecord) throw new ApiError(404, "Appointment not found for this patient");
  }

  const prescription = await Prescription.create({
    patient,
    doctor: user._id,
    clinic: user.clinic,
    appointment,
    diagnosis: diagnosis.trim(),
    medicines: cleanMedicines,
    advice,
    notes,
  });

  if (followUpAt) {
    await createFollowUp(
      {
        patient,
        prescription: prescription._id,
        followUpDate: followUpAt,
        reason: `Follow-up for ${prescription.diagnosis}`,
      },
      user
    );
  }

  return prescription;
};

// Doctors see only their own prescriptions; admins see all
export const getPrescriptions = async ({ patient, page, limit }, user) => {
  const filter = {};
  if (patient) {
    assertValidId(patient, "patient");
    filter.patient = patient;
  }
  if (user.role === "doctor") filter.doctor = user._id;
  if (user.clinic) filter.clinic = user.clinic;

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);

  const [prescriptions, total] = await Promise.all([
    populateRefs(
      Prescription.find(filter)
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
    ),
    Prescription.countDocuments(filter),
  ]);

  return {
    prescriptions,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
    },
  };
};

// Full history of one patient, from every doctor (continuity of care)
export const getPatientHistory = async (patientId, user) => {
  assertValidId(patientId, "patient");
  return populateRefs(Prescription.find({ patient: patientId, ...(user.clinic ? { clinic: user.clinic } : {}) }).sort({ createdAt: -1 }));
};
