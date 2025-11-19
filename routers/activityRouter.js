// routes/activityRoutes.js
import express from "express";
import { auth } from "../middleware/auth.js";
import { addActivity, getActivitiesByLead } from "../controllers/activityController.js";

const router = express.Router();

router.post("/", auth, addActivity);
router.get("/lead/:leadId", auth, getActivitiesByLead);

export default router;
