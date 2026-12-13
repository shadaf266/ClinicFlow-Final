import api from "./api";

export const getFollowUps = async (params) =>
  (await api.get("/followups", { params })).data.data;

export const getSummary = async () =>
  (await api.get("/followups/summary")).data.data;

export const getFollowUp = async (id) =>
  (await api.get(`/followups/${id}`)).data.data;

export const createFollowUp = async (payload) =>
  (await api.post("/followups", payload)).data.data;

export const updateFollowUp = async (id, payload) =>
  (await api.put(`/followups/${id}`, payload)).data.data;

export const updateStatus = async (id, status) =>
  (await api.patch(`/followups/${id}/status`, { status })).data.data;

export const deleteFollowUp = async (id) =>
  (await api.delete(`/followups/${id}`)).data.data;
