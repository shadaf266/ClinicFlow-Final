import { Router } from "express";
import { list, create, getOne, update, remove } from "./patient.controller.js";
import { validatePatient } from "./patient.validation.js";
const router = Router();
router.route("/").get(list).post(validatePatient, create);
router.route("/:id").get(getOne).put(validatePatient, update).delete(remove);
export default router;
