// routes/leadRoutes.js
import express from "express";
import { auth } from "../middleware/auth.js";
import { allowRoles } from "../middleware/role.js";
import { createLead, getLeads, getLead, updateLead, deleteLead } from "../controllers/leadController.js";

const router = express.Router();

router.post("/", auth, allowRoles("admin", "manager", "sales"), createLead);
router.get("/", auth, getLeads);
router.get("/:id", auth, getLead);
router.put("/:id", auth, allowRoles("admin", "manager", "sales"), updateLead);
router.delete("/:id", auth, allowRoles("admin", "manager"), deleteLead);

export default router;
