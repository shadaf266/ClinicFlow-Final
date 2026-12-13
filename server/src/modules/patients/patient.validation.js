import ApiError from "../../utils/ApiError.js";
export const validatePatient = (req, res, next) => {
  const { name, phone, email } = req.body || {};
  if (req.method === "POST" && (!name?.trim() || !phone?.trim())) throw new ApiError(400, "Patient name and phone are required");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiError(400, "Enter a valid email address");
  next();
};
