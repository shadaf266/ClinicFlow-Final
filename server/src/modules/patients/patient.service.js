import Patient from "../../models/Patient.js";
import ApiError from "../../utils/ApiError.js";
import assertValidId from "../../utils/assertValidId.js";

const scope = (user) => user.clinic ? { clinic: user.clinic } : {};
export const listPatients = async ({ search = "", page = 1, limit = 10 }, user) => {
  const filter = { ...scope(user) };
  if (search.trim()) filter.$or = [
    { name: { $regex: search.trim(), $options: "i" } },
    { phone: { $regex: search.trim(), $options: "i" } },
    { email: { $regex: search.trim(), $options: "i" } },
  ];
  const p = Math.max(1, Number(page) || 1), l = Math.min(100, Math.max(1, Number(limit) || 10));
  const [patients, total] = await Promise.all([
    Patient.find(filter).sort({ createdAt: -1 }).skip((p - 1) * l).limit(l),
    Patient.countDocuments(filter),
  ]);
  return { patients, pagination: { page: p, limit: l, total, pages: Math.ceil(total / l) } };
};
export const createPatient = async (data, user) => {
  if (!data.name?.trim() || !data.phone?.trim()) throw new ApiError(400, "Patient name and phone are required");
  return Patient.create({ ...data, name: data.name.trim(), phone: data.phone.trim(), clinic: user.clinic, createdBy: user._id });
};
export const getPatient = async (id, user) => {
  assertValidId(id, "patient");
  const patient = await Patient.findOne({ _id: id, ...scope(user) });
  if (!patient) throw new ApiError(404, "Patient not found");
  return patient;
};
export const updatePatient = async (id, data, user) => {
  const patient = await getPatient(id, user);
  const allowed = ["name","dateOfBirth","gender","phone","email","address","emergencyContact","medicalHistory","allergies"];
  for (const key of allowed) if (data[key] !== undefined) patient[key] = data[key];
  await patient.save();
  return patient;
};
export const deletePatient = async (id, user) => {
  const patient = await getPatient(id, user);
  await patient.deleteOne();
};
