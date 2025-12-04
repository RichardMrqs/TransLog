import { Router } from "express";
import { auth } from "../middlewares/authMiddleware.js";
import { getReport } from "../controllers/reportController.js";

const router = Router();

router.get("/", auth, getReport);

export default router;
