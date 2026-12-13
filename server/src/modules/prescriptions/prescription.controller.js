import { sendSuccess } from "../../utils/ApiResponse.js";
import {
  createPrescription,
  getPrescriptions,
  getPatientHistory,
} from "./prescription.service.js";

export const create = async (req, res) => {
  const prescription = await createPrescription(req.body, req.user);
  return sendSuccess(res, {
    statusCode: 201,
    message: "Prescription created successfully",
    data: prescription,
  });
};

export const list = async (req, res) => {
  const data = await getPrescriptions(req.query, req.user);
  return sendSuccess(res, { message: "Prescriptions fetched", data });
};

export const history = async (req, res) => {
  const prescriptions = await getPatientHistory(req.params.patientId, req.user);
  return sendSuccess(res, {
    message: "Prescription history fetched",
    data: { prescriptions, count: prescriptions.length },
  });
};