import { Router } from "express";
import { auth } from "../middlewares/authMiddleware.js";
import {
  getRoutes,
  getRoute,
  createRoute,
  updateRoute,
  deleteRoute
} from "../controllers/routeController.js";

const router = Router();

router.get("/", auth, getRoutes);
router.get("/:id", auth, getRoute);
router.post("/", auth, createRoute);
router.put("/:id", auth, updateRoute);
router.delete("/:id", auth, deleteRoute);

export default router;
