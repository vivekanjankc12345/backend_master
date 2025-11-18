// backend/models/Notification.js
import { DataTypes, Model } from "sequelize";
import { sequelize } from "../config/sequelize.js";

class Notification extends Model {}

Notification.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    message: { type: DataTypes.STRING, allowNull: false },
    userId: { type: DataTypes.INTEGER, allowNull: true }, // null => broadcast
    data: { type: DataTypes.JSONB, allowNull: true }, // optional structured payload
    isRead: { type: DataTypes.BOOLEAN, defaultValue: false },
  },
  {
    sequelize,
    modelName: "Notification",
    timestamps: true,
  }
);

export default Notification;
