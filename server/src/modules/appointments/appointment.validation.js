import ApiError from "../../utils/ApiError.js";
export const validateAppointment = (req, res, next) => {
  const { patient, appointmentDate, durationMinutes } = req.body || {};
  if (req.method === "POST" && (!patient || !appointmentDate)) throw new ApiError(400, "Patient and appointment date are required");
  if (durationMinutes !== undefined && (!Number.isFinite(Number(durationMinutes)) || Number(durationMinutes) < 5 || Number(durationMinutes) > 240)) throw new ApiError(400, "Duration must be between 5 and 240 minutes");
  next();
};
