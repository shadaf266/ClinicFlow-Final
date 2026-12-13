import { sendSuccess } from "../../utils/ApiResponse.js";
import { getDashboardStats } from "./dashboard.service.js";

export const stats = async (req, res) => {
  const data = await getDashboardStats(req.user);
  return sendSuccess(res, { message: "Dashboard stats fetched", data });
};
