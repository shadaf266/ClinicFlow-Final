import { Router } from "express";
import { create, list, history } from "./prescription.controller.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";

const router = Router();

router.use(authorizeRoles("admin", "doctor"));

router.post("/", create);
router.get("/", list);
router.get("/history/:patientId", history);

export default router;