import { sendSuccess } from "../../utils/ApiResponse.js";
import * as service from "./followup.service.js";

export const create = async (req, res) => {
  const followUp = await service.createFollowUp(req.body, req.user);
  return sendSuccess(res, {
    statusCode: 201,
    message: "Follow-up created successfully",
    data: followUp,
  });
};

export const list = async (req, res) => {
  const data = await service.getFollowUps(req.query, req.user);
  return sendSuccess(res, { message: "Follow-ups fetched", data });
};

export const summary = async (req, res) => {
  const data = await service.getFollowUpSummary(req.user);
  return sendSuccess(res, { message: "Follow-up summary fetched", data });
};

export const getOne = async (req, res) => {
  const data = await service.getFollowUpById(req.params.id, req.user);
  return sendSuccess(res, { message: "Follow-up fetched", data });
};

export const update = async (req, res) => {
  const data = await service.updateFollowUp(req.params.id, req.body, req.user);
  return sendSuccess(res, { message: "Follow-up updated", data });
};

export const updateStatus = async (req, res) => {
  const data = await service.updateFollowUpStatus(
    req.params.id,
    req.body.status,
    req.user
  );
  return sendSuccess(res, { message: "Follow-up status updated", data });
};

export const remove = async (req, res) => {
  await service.deleteFollowUp(req.params.id, req.user);
  return sendSuccess(res, { message: "Follow-up deleted", data: null });
};
