import mongoose from "mongoose";
import ApiError from "./ApiError.js";

export default function assertValidId(id, label) {
  if (!id || !mongoose.isValidObjectId(id)) {
    throw new ApiError(400, `Valid ${label} id is required`);
  }
}