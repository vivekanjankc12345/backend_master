// models/Lead.js
import { DataTypes, Model } from "sequelize";
import { sequelize } from "../config/sequelize.js";

class Lead extends Model {}

Lead.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false },
    phone: { type: DataTypes.STRING, allowNull: true },
    status: {
      type: DataTypes.ENUM(
        "pending",
        "verified",
        "follow_up",
        "converted",
        "lost",
        "rejected"
      ),
      defaultValue: "pending",
    },
    ownerId: { type: DataTypes.INTEGER, allowNull: false },
  },
  {
    sequelize,
    modelName: "Lead",
    timestamps: true,
  }
);

export default Lead;
