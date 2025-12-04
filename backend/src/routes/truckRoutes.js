import { Router } from "express";
import { auth } from "../middlewares/authMiddleware.js";
import {
  getTrucks,
  createTruck
} from "../controllers/truckController.js";

const router = Router();

router.get("/", auth, getTrucks);
router.post("/", auth, createTruck);

export default router;
