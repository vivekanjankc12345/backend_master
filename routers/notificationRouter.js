// backend/routes/notificationRoutes.js
import express from "express";
import { auth } from "../middleware/auth.js";
import { Notification } from "../models/index.js";
import { Op } from "sequelize";

const notificationRoutes = express.Router();

// GET /api/notifications
// returns personal notifications AND broadcast ones (userId IS NULL)
notificationRoutes.get("/", auth, async (req, res) => {
  try {
    const items = await Notification.findAll({
      where: {
        [Op.or]: [{ userId: req.user.id }, { userId: null }],
      },
      order: [["createdAt", "DESC"]],
      limit: 200,
    });
    res.json(items);
  } catch (err) {
    console.error("Fetch notifications error:", err);
    res.status(500).json({ message: err.message });
  }
});

// mark single notification as read
notificationRoutes.put("/:id/read", auth, async (req, res) => {
  try {
    const n = await Notification.findByPk(req.params.id);
    if (!n) return res.status(404).json({ message: "Not found" });

    // if personal notification and not owned by user, forbid
    if (n.userId && n.userId !== req.user.id) return res.status(403).json({ message: "Forbidden" });

    // For broadcast notifications (userId === null) we cannot update a single row because it's shared.
    // Option: either ignore marking broadcast rows, or create per-user read-tracking (not implemented).
    if (n.userId === null) {
      // we choose to return success but do not modify the broadcast row.
      return res.json({ success: true, message: "Broadcast notification - cannot mark global row as read. Consider implementing per-user read-tracking." });
    }

    await n.update({ isRead: true });
    res.json({ success: true });
  } catch (err) {
    console.error("Mark read error:", err);
    res.status(500).json({ message: err.message });
  }
});

// mark all personal notifications as read
notificationRoutes.put("/mark-all-read", auth, async (req, res) => {
  try {
    await Notification.update({ isRead: true }, { where: { userId: req.user.id } });
    res.json({ success: true });
  } catch (err) {
    console.error("Mark all read error:", err);
    res.status(500).json({ message: err.message });
  }
});

export default notificationRoutes;
