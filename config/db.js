import { sequelize } from "./sequelize.js";

export const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log("PostgreSQL Connected Successfully");
  } catch (error) {
    console.error("DB Connection Failed:", error);
    process.exit(1);
  }
};
