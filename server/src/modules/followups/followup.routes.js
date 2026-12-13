import { Router } from "express";
import {
  create,
  list,
  summary,
  getOne,
  update,
  updateStatus,
  remove,
} from "./followup.controller.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";

const router = Router();

router.use(authorizeRoles("admin", "doctor"));

router.get("/summary", summary); // must stay above "/:id"
router.post("/", create);
router.get("/", list);
router.get("/:id", getOne);
router.put("/:id", update);
router.patch("/:id/status", updateStatus);
router.delete("/:id", authorizeRoles("admin"), remove);

export default router;
