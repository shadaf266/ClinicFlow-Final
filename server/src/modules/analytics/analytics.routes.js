import { Router } from "express";
import { summary } from "./analytics.controller.js";
const router=Router();
router.get("/",summary);
export default router;
