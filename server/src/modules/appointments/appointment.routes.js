import { Router } from "express";
import { list,create,update,remove } from "./appointment.controller.js";
import { validateAppointment } from "./appointment.validation.js";
const router=Router();
router.route("/").get(list).post(validateAppointment,create);
router.route("/:id").put(validateAppointment,update).delete(remove);
export default router;
