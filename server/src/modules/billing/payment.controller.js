import { sendSuccess } from "../../utils/ApiResponse.js";
import * as service from "./payment.service.js";
export const list=async(req,res)=>sendSuccess(res,{message:"Payments fetched",data:await service.listPayments(req.query,req.user)});
export const create=async(req,res)=>sendSuccess(res,{statusCode:201,message:"Payment recorded",data:{payment:await service.createPayment(req.body,req.user)}});
export const update=async(req,res)=>sendSuccess(res,{message:"Payment updated",data:{payment:await service.updatePayment(req.params.id,req.body,req.user)}});
export const remove=async(req,res)=>{await service.deletePayment(req.params.id,req.user);return sendSuccess(res,{message:"Payment deleted"});};
