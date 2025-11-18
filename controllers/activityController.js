import { Activity, Lead, User } from "../models/index.js";
import { getIO } from "../utils/socket.js";
import { sendEmail } from "../utils/email.js";

export const addActivity = async (req, res) => {
  try {
    const activity = await Activity.create(req.body);

    const io = getIO();
    io.emit("activity_added", { message: "New activity added", activity });

    const lead = await Lead.findByPk(activity.leadId);
    const owner = await User.findByPk(lead.ownerId);

    await sendEmail(
      owner.email,
      "New Activity Added",
      `<h3>New Activity for ${lead.name}</h3>
       <p>Type: ${activity.type}</p>
       <p>Description: ${activity.description}</p>`
    );

    res.json(activity);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
