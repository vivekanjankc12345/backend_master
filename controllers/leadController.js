// controllers/leadController.js
import { Lead, Activity, User } from "../models/index.js";
import { getIO } from "../utils/socket.js";
import { sendEmail } from "../utils/email.js";

export const createLead = async (req, res) => {
  try {
    const { name, email, phone, ownerId } = req.body;
    const owner = ownerId || req.user.id;

    const lead = await Lead.create({ name, email, phone, ownerId: owner });

    // Send socket event
    try {
      const io = getIO();
      io.emit("lead_created", { lead });
    } catch (e) {
      console.warn("Socket not initialized:", e.message);
    }

    // Send email to owner (best-effort)
    try {
      const user = await User.findByPk(owner);
      if (user?.email) {
        await sendEmail(user.email, "New Lead Assigned", `<p>You have been assigned a new lead: <strong>${lead.name}</strong></p>`);
      }
    } catch (e) {
      console.warn("Email error:", e.message);
    }

    res.json(lead);
  } catch (err) {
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
        createdBy: req.user.id,
      });

      try {
        const io = getIO();
        io.emit("activity_added", { activity });
      } catch (e) {}
    }

    try {
      const io = getIO();
      io.emit("lead_updated", { lead });
    } catch (e) {}

    res.json(lead);
  } catch (err) {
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
