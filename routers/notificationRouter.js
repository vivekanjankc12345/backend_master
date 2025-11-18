// backend/routes/notificationRoutes.js
import express from "express";
import { auth } from "../middleware/auth.js";
import { Notification } from "../models/index.js";

const notificationRoutes = express.Router();

notificationRoutes.get("/", auth, async (req, res) => {
  const items = await Notification.findAll({
    where: { userId: req.user.id }, // personal only
    order: [["createdAt", "DESC"]],
    limit: 100,
  });
  res.json(items);
});

// mark single notification as read
notificationRoutes.put("/:id/read", auth, async (req, res) => {
  const n = await Notification.findByPk(req.params.id);
  if (!n) return res.status(404).json({ message: "Not found" });
  if (n.userId && n.userId !== req.user.id) return res.status(403).json({ message: "Forbidden" });
  await n.update({ isRead: true });
  res.json({ success: true });
});

// mark all as read
notificationRoutes.put("/mark-all-read", auth, async (req, res) => {
  await Notification.update({ isRead: true }, { where: { userId: req.user.id } });
  res.json({ success: true });
});

export default notificationRoutes;
