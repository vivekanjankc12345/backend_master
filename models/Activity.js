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
    description: { type: DataTypes.TEXT, allowNull: false },
    createdBy: { type: DataTypes.INTEGER, allowNull: true },
  },
  {
    sequelize,
    modelName: "Activity",
    timestamps: true,
  }
);

export default Activity;
