// backend/models/index.js
import { sequelize } from "../config/sequelize.js";
import User from "./User.js";
import Lead from "./Lead.js";
import Activity from "./Activity.js";
import Notification from "./Notification.js";

 
// Associations
User.hasMany(Lead, { foreignKey: "ownerId", onDelete: "CASCADE" });
Lead.belongsTo(User, { foreignKey: "ownerId" });

Lead.hasMany(Activity, { foreignKey: "leadId", onDelete: "CASCADE" });
Activity.belongsTo(Lead, { foreignKey: "leadId" });

// Notifications: optional relation to User
User.hasMany(Notification, { foreignKey: "userId", onDelete: "SET NULL" });
Notification.belongsTo(User, { foreignKey: "userId" });

export { sequelize, User, Lead, Activity, Notification };
