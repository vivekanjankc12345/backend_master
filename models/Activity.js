// models/Activity.js
import { DataTypes, Model } from "sequelize";
import { sequelize } from "../config/sequelize.js";

class Activity extends Model {}

Activity.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    leadId: { type: DataTypes.INTEGER, allowNull: false },
    type: {
      type: DataTypes.ENUM("note", "call", "meeting", "status_change"),
      defaultValue: "note",
    },
    subject: { type: DataTypes.STRING, allowNull: true },
    description: { type: DataTypes.TEXT, allowNull: false },
    scheduledAt: { type: DataTypes.DATE, allowNull: true },
    durationMinutes: { type: DataTypes.INTEGER, allowNull: true },
    location: { type: DataTypes.STRING, allowNull: true },
    outcome: { type: DataTypes.TEXT, allowNull: true },
    createdBy: { type: DataTypes.INTEGER, allowNull: true },
  },
  {
    sequelize,
    modelName: "Activity",
    timestamps: true,
  }
);

export default Activity;
