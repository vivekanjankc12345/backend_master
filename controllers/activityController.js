// backend/controllers/activityController.js
import { Activity, Lead, User, Notification } from "../models/index.js";
import { getIO } from "../utils/socket.js";
import { sendEmail } from "../utils/email.js";
import { emitNotification } from "../utils/notificationEmitter.js";

export const addActivity = async (req, res) => {
  try {
    if (!req.body || !req.body.leadId || !req.body.description) {
      return res.status(400).json({ message: "Missing required fields: leadId, description" });
    }

    const {
      leadId,
      type = "note",
      description,
      subject,
      scheduledAt,
      durationMinutes,
      location,
      outcome,
    } = req.body;

    const parsedDuration =
      durationMinutes !== undefined && durationMinutes !== null
        ? Number(durationMinutes)
        : null;
    const durationValue = Number.isFinite(parsedDuration) ? parsedDuration : null;

    const scheduledDate = scheduledAt ? new Date(scheduledAt) : null;
    const validScheduledAt = scheduledDate && !Number.isNaN(scheduledDate.valueOf()) ? scheduledDate : null;

    const activity = await Activity.create({
      leadId,
      type,
      description,
      subject: subject?.trim() || null,
      scheduledAt: validScheduledAt,
      durationMinutes: durationValue,
      location: location?.trim() || null,
      outcome: outcome?.trim() || null,
      createdBy: req.user?.id || null,
    });

    // socket: broadcast new activity
    try {
      const io = getIO();
      io.emit("activity_added", { message: "New activity added", activity });
    } catch (e) {
      console.warn("Socket emit failed:", e.message);
    }

    // create a notification for the owner of the lead (if exists)
    const lead = await Lead.findByPk(activity.leadId);
    if (lead) {
      const owner = await User.findByPk(lead.ownerId).catch(() => null);

      const summary =
        activity.type === "call"
          ? `Call logged${activity.subject ? `: ${activity.subject}` : ""}`
          : activity.type === "meeting"
          ? `Meeting added${activity.subject ? `: ${activity.subject}` : ""}`
          : `Activity added`;

      const notification = await Notification.create({
        message: `${summary} for lead "${lead.name}"`,
        userId: owner ? owner.id : null,
        data: { activityId: activity.id, leadId: lead.id, type: activity.type },
      });
      emitNotification(notification);

      // if owner has email, attempt to send an email (best-effort)
      if (owner?.email) {
        const html = `<h3>New ${activity.type} for ${lead.name}</h3>
          ${activity.subject ? `<p><strong>Subject:</strong> ${activity.subject}</p>` : ""}
          ${
            activity.scheduledAt
              ? `<p><strong>When:</strong> ${new Date(activity.scheduledAt).toLocaleString()}</p>`
              : ""
          }
          ${
            activity.durationMinutes
              ? `<p><strong>Duration:</strong> ${activity.durationMinutes} min</p>`
              : ""
          }
          <p>${activity.description}</p>`;
        const result = await sendEmail(owner.email, "New Activity Added", html);
        if (!result.ok) {
          console.warn("Failed sending activity email:", result.error?.message || result.error);
        }
      }
    } else {
      // if lead missing, create a broadcast notification instead
      const notification = await Notification.create({
        message: `New ${activity.type} logged (lead not found)`,
        userId: null,
        data: { activityId: activity.id },
      });
      emitNotification(notification);
    }

    return res.json(activity);
  } catch (err) {
    console.error("addActivity error:", err);
    return res.status(500).json({ message: err.message });
  }
};

export const getActivitiesByLead = async (req, res) => {
  try {
    const activities = await Activity.findAll({
      where: { leadId: req.params.leadId },
      order: [["createdAt", "DESC"]],
    });
    res.json(activities);
  } catch (err) {
    console.error("getActivitiesByLead error:", err);
    res.status(500).json({ message: err.message });
  }
};
