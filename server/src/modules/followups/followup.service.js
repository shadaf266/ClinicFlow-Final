import mongoose from "mongoose";
import FollowUp from "../../models/FollowUp.js";
import Prescription from "../../models/Prescription.js";
import Appointment from "../../models/Appointment.js";
import ApiError from "../../utils/ApiError.js";
import assertValidId from "../../utils/assertValidId.js";
import populateRefs from "../../utils/populateRefs.js";

const STATUSES = ["pending", "completed", "cancelled"];

const startOfTodayUtc = () => {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d;
};

export const parseFutureDate = (value) => {
  if (!value) throw new ApiError(400, "Follow-up date is required");
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new ApiError(400, "Follow-up date is invalid");
  }
  if (date < startOfTodayUtc()) {
    throw new ApiError(400, "Follow-up date cannot be in the past");
  }
  return date;
};

// Doctors only work with their own follow-ups; admins see everything
const scopeFor = (user) => ({ ...(user.clinic ? { clinic: user.clinic } : {}), ...(user.role === "doctor" ? { doctor: user._id } : {}) });

// "overdue" is never stored: it is a pending follow-up whose date has passed
const withDisplayStatus = (doc) => {
  const obj = doc.toObject();
  obj.displayStatus =
    obj.status === "pending" && obj.followUpDate < startOfTodayUtc()
      ? "overdue"
      : obj.status;
  return obj;
};

const statusFilter = (status) => {
  if (!status) return {};
  const today = startOfTodayUtc();
  if (status === "overdue") return { status: "pending", followUpDate: { $lt: today } };
  if (status === "pending") return { status: "pending", followUpDate: { $gte: today } };
  if (STATUSES.includes(status)) return { status };
  throw new ApiError(400, `Invalid status filter: ${status}`);
};

const findAccessible = async (id, user) => {
  assertValidId(id, "follow-up");
  const followUp = await FollowUp.findOne({ _id: id, ...scopeFor(user) });
  if (!followUp) throw new ApiError(404, "Follow-up not found");
  return followUp;
};

export const createFollowUp = async (data, user) => {
  const { patient, prescription, appointment, followUpDate, reason, notes } = data;

  assertValidId(patient, "patient");
  if (appointment) assertValidId(appointment, "appointment");

  if (typeof reason !== "string" || !reason.trim()) {
    throw new ApiError(400, "Reason is required");
  }
  const date = parseFutureDate(followUpDate);

  if (mongoose.models.Patient) {
    const patientExists = await mongoose.models.Patient.exists({ _id: patient, ...(user.clinic ? { clinic: user.clinic } : {}) });
    if (!patientExists) throw new ApiError(404, "Patient not found");
  }

  if (appointment) {
    const appointmentRecord = await Appointment.findOne({ _id: appointment, patient, ...(user.clinic ? { clinic: user.clinic } : {}) });
    if (!appointmentRecord) throw new ApiError(404, "Appointment not found for this patient");
  }

  if (prescription) {
    assertValidId(prescription, "prescription");
    const rx = await Prescription.findById(prescription).select("patient");
    if (!rx) throw new ApiError(404, "Prescription not found");
    if (String(rx.patient) !== String(patient)) {
      throw new ApiError(400, "Prescription does not belong to this patient");
    }
  }

  return FollowUp.create({
    patient,
    doctor: user._id,
    clinic: user.clinic,
    prescription,
    appointment,
    followUpDate: date,
    reason: reason.trim(),
    notes,
  });
};

export const getFollowUps = async ({ status, patient, page, limit }, user) => {
  const filter = { ...scopeFor(user), ...statusFilter(status) };
  if (patient) {
    assertValidId(patient, "patient");
    filter.patient = patient;
  }

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
  const sortDir = ["completed", "cancelled"].includes(status) ? -1 : 1;

  const [docs, total] = await Promise.all([
    populateRefs(
      FollowUp.find(filter)
        .sort({ followUpDate: sortDir })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
    ),
    FollowUp.countDocuments(filter),
  ]);

  return {
    followUps: docs.map(withDisplayStatus),
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
    },
  };
};

// Counts for the tabs and the dashboard cards
export const getFollowUpSummary = async (user) => {
  const scope = scopeFor(user);
  const today = startOfTodayUtc();

  const [pending, overdue, completed, cancelled] = await Promise.all([
    FollowUp.countDocuments({ ...scope, status: "pending", followUpDate: { $gte: today } }),
    FollowUp.countDocuments({ ...scope, status: "pending", followUpDate: { $lt: today } }),
    FollowUp.countDocuments({ ...scope, status: "completed" }),
    FollowUp.countDocuments({ ...scope, status: "cancelled" }),
  ]);

  return { pending, overdue, completed, cancelled };
};

export const getFollowUpById = async (id, user) => {
  assertValidId(id, "follow-up");
  const followUp = await populateRefs(
    FollowUp.findOne({ _id: id, ...scopeFor(user) })
  );
  if (!followUp) throw new ApiError(404, "Follow-up not found");
  return withDisplayStatus(followUp);
};

export const updateFollowUp = async (id, data, user) => {
  const followUp = await findAccessible(id, user);
  if (followUp.status !== "pending") {
    throw new ApiError(400, "Only pending follow-ups can be edited");
  }

  const { followUpDate, reason, notes } = data;

  if (followUpDate !== undefined) followUp.followUpDate = parseFutureDate(followUpDate);
  if (reason !== undefined) {
    if (typeof reason !== "string" || !reason.trim()) {
      throw new ApiError(400, "Reason is required");
    }
    followUp.reason = reason.trim();
  }
  if (notes !== undefined) followUp.notes = notes;

  await followUp.save();
  return followUp;
};

export const updateFollowUpStatus = async (id, status, user) => {
  if (!STATUSES.includes(status)) {
    throw new ApiError(400, `Status must be one of: ${STATUSES.join(", ")}`);
  }
  const followUp = await findAccessible(id, user);

  followUp.status = status;
  followUp.completedAt = status === "completed" ? new Date() : undefined;
  await followUp.save();
  return followUp;
};

export const deleteFollowUp = async (id, user) => {
  const followUp = await findAccessible(id, user);
  await followUp.deleteOne();
};
