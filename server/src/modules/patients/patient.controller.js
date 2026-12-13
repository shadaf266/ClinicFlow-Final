import { sendSuccess } from "../../utils/ApiResponse.js";
import * as service from "./patient.service.js";
export const list = async (req,res) => sendSuccess(res,{message:"Patients fetched",data:await service.listPatients(req.query,req.user)});
export const create = async (req,res) => sendSuccess(res,{statusCode:201,message:"Patient created",data:{patient:await service.createPatient(req.body,req.user)}});
export const getOne = async (req,res) => sendSuccess(res,{data:{patient:await service.getPatient(req.params.id,req.user)}});
export const update = async (req,res) => sendSuccess(res,{message:"Patient updated",data:{patient:await service.updatePatient(req.params.id,req.body,req.user)}});
export const remove = async (req,res) => { await service.deletePatient(req.params.id,req.user); return sendSuccess(res,{message:"Patient deleted"}); };
