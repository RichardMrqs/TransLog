import express from "express";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import driverRoutes from "./routes/driverRoutes.js";
import truckRoutes from "./routes/truckRoutes.js";
import routeRoutes from "./routes/routeRoutes.js";
import vehicleRoutes from "./routes/vehicleRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";


const app = express();

app.use(cors());
app.use(express.json()); // ← ESSENCIAL

// ROTAS
app.use("/auth", authRoutes);
app.use("/drivers", driverRoutes);
app.use("/trucks", truckRoutes);
app.use("/routes", routeRoutes);
app.use("/vehicles", vehicleRoutes);
app.use("/reports", reportRoutes);
app.use('/vehicles', vehicleRoutes);

export default app;
