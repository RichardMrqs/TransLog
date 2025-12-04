import { Router } from "express";
import { auth } from "../middlewares/authMiddleware.js";
import {
  getDrivers,
  getDriver,
  createDriver,
  updateDriver,
  deleteDriver
} from "../controllers/driverController.js";

const router = Router();

router.get("/", auth, getDrivers);
router.get("/:id", auth, getDriver);
router.post("/", auth, createDriver);
router.put("/:id", auth, updateDriver);
router.delete("/:id", auth, deleteDriver);

export default router;
