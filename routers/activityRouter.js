// routes/activityRoutes.js
import express from "express";
import { auth } from "../middleware/auth.js";
import { addActivity } from "../controllers/activityController.js";

const router = express.Router();

router.post("/", auth, addActivity);

export default router;
