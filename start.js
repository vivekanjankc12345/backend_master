// start.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

import { connectDB } from "./config/db.js";
import { sequelize } from "./models/index.js";
import { ensureEnums } from "./config/ensureEnums.js";
import { ensureActivitySchema } from "./config/ensureActivitySchema.js";

import authRoutes from "./routers/authRouter.js";
import userRoutes from "./routers/userRouter.js";
import leadRoutes from "./routers/leadRouter.js";
import activityRoutes from "./routers/activityRouter.js";
import notificationRoutes from "./routers/notificationRouter.js";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/activities", activityRoutes);
app.use("/api/notifications", notificationRoutes);

app.get("/", (req, res) => {
  res.send("CRM Backend Running");
});

// Initialize app (DB + Sequelize Sync)
export const initApp = async () => {
  await connectDB();                // Connect Postgres
  await ensureEnums();              // Keep enums aligned with frontend
  await ensureActivitySchema();     // Add optional activity columns
  await sequelize.sync();           // Sync models
  return app;
};

export default app;
