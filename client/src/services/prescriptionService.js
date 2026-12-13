import api from "./api";

export const createPrescription = async (payload) => {
  const { data } = await api.post("/prescriptions", payload);
  return data.data;
};

export const getPrescriptions = async (params) => {
  const { data } = await api.get("/prescriptions", { params });
  return data.data; // { prescriptions, pagination }
};
