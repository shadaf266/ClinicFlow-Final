import { sendSuccess } from "../../utils/ApiResponse.js";
import { registerUser, loginUser } from "./auth.service.js";

export const register = async (req, res) => {
  const data = await registerUser(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: "Registered successfully",
    data,
  });
};

export const login = async (req, res) => {
  const data = await loginUser(req.body);
  return sendSuccess(res, { message: "Login successful", data });
};

// Returns the logged-in user (used by the client to restore a session)
export const me = async (req, res) => {
  const { _id, name, email, role, phone, clinic, createdAt } = req.user;
  return sendSuccess(res, {
    message: "Current user",
    data: { user: { id: _id, name, email, role, phone, clinic, createdAt } },
  });
};