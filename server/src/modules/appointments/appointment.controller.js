import { sendSuccess } from "../../utils/ApiResponse.js";
import * as service from "./appointment.service.js";
export const list=async(req,res)=>sendSuccess(res,{message:"Appointments fetched",data:await service.listAppointments(req.query,req.user)});
export const create=async(req,res)=>sendSuccess(res,{statusCode:201,message:"Appointment booked",data:{appointment:await service.createAppointment(req.body,req.user)}});
export const update=async(req,res)=>sendSuccess(res,{message:"Appointment updated",data:{appointment:await service.updateAppointment(req.params.id,req.body,req.user)}});
export const remove=async(req,res)=>{await service.deleteAppointment(req.params.id,req.user);return sendSuccess(res,{message:"Appointment deleted"});};
