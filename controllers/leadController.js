// controllers/leadController.js
import { Lead, Activity, User, Notification } from "../models/index.js";
import { getIO } from "../utils/socket.js";
import { sendEmail } from "../utils/email.js";
import { emitNotification } from "../utils/notificationEmitter.js";

export const createLead = async (req, res) => {
  try {
    const { name, email, phone, ownerId } = req.body;
    if (!name || !email) return res.status(400).json({ message: "Name and email required" });

    const owner = ownerId || req.user?.id;
    const lead = await Lead.create({ name, email, phone, ownerId: owner });

    // socket event
    try {
      const io = getIO();
      io.emit("lead_created", { lead });
    } catch (e) {
      console.warn("Socket not initialized:", e.message);
    }

    // create notification for owner (or broadcast if owner missing)
    try {
      const user = owner ? await User.findByPk(owner) : null;
      const notification = await Notification.create({
        message: `You have been assigned a new lead: ${lead.name}`,
        userId: user ? user.id : null,
        data: { leadId: lead.id },
      });
      emitNotification(notification);

      if (user?.email) {
        const result = await sendEmail(user.email, "New Lead Assigned", `<p>You have been assigned a new lead: <strong>${lead.name}</strong></p>`);
        if (!result.ok) console.warn("Email error (createLead):", result.error?.message || result.error);
      }
    } catch (e) {
      console.warn("Notification/email creation failed:", e.message);
    }

    res.json(lead);
  } catch (err) {
    console.error("createLead error:", err);
    res.status(500).json({ message: err.message });
  }
};

export const getLeads = async (req, res) => {
  try {
    const leads = await Lead.findAll({
      include: [{ model: Activity }],
      order: [["createdAt", "DESC"]],
    });
    res.json(leads);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getLead = async (req, res) => {
  try {
    const lead = await Lead.findByPk(req.params.id, { include: [{ model: Activity }] });
    if (!lead) return res.status(404).json({ message: "Lead not found" });
    res.json(lead);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateLead = async (req, res) => {
  try {
    const lead = await Lead.findByPk(req.params.id);
    if (!lead) return res.status(404).json({ message: "Lead not found" });

    const oldStatus = lead.status;
    await lead.update(req.body);

    // Auto-create activity for status change
    if (req.body.status && req.body.status !== oldStatus) {
      const activity = await Activity.create({
        leadId: lead.id,
        type: "status_change",
        description: `Lead moved from ${oldStatus} → ${req.body.status}`,
        createdBy: req.user?.id || null,
      });

      // DB notification for owner
      try {
        const owner = await User.findByPk(lead.ownerId).catch(() => null);
        const notification = await Notification.create({
          message: `Lead "${lead.name}" changed status: ${oldStatus} → ${req.body.status}`,
          userId: owner ? owner.id : null,
          data: { leadId: lead.id, activityId: activity.id },
        });
        emitNotification(notification);

        if (owner?.email) {
          const result = await sendEmail(owner.email, `Lead Status Updated: ${lead.name}`, `<p>Status changed from <strong>${oldStatus}</strong> to <strong>${req.body.status}</strong></p>`);
          if (!result.ok) console.warn("Email error (updateLead):", result.error?.message || result.error);
        }
      } catch (e) {
        console.warn("Notification/email for status change failed:", e.message);
      }

      try {
        const io = getIO();
        io.emit("activity_added", { activity });
      } catch (e) {
        console.warn("Socket emit failed:", e.message);
      }
    }

    // emit lead updated
    try {
      const io = getIO();
      io.emit("lead_updated", { lead });
    } catch (e) {
      console.warn("Socket emit failed:", e.message);
    }

    res.json(lead);
  } catch (err) {
    console.error("updateLead error:", err);
    res.status(500).json({ message: err.message });
  }
};

export const deleteLead = async (req, res) => {
  try {
    const lead = await Lead.findByPk(req.params.id);
    if (!lead) return res.status(404).json({ message: "Lead not found" });

    await lead.destroy();

    try {
      const io = getIO();
      io.emit("lead_deleted", { id: lead.id });
    } catch (e) {}

    res.json({ message: "Lead removed" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
