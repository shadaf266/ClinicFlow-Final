import { sendSuccess } from "../../utils/ApiResponse.js";
import { getAnalytics } from "./analytics.service.js";
export const summary=async(req,res)=>sendSuccess(res,{message:"Analytics fetched",data:await getAnalytics(req.user)});
