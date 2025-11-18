// seeds/seedUsers.js
import bcrypt from "bcryptjs";
import { sequelize, User } from "../models/index.js";

const run = async () => {
  await sequelize.sync();

  const users = [
    { name: "Admin User", email: "admin@crm.test", role: "admin", password: "Admin@123" },
    { name: "Manager User", email: "manager@crm.test", role: "manager", password: "Manager@123" },
    { name: "Sales User", email: "sales@crm.test", role: "sales", password: "Sales@123" },
  ];

  for (const u of users) {
    const exists = await User.findOne({ where: { email: u.email } });
    if (!exists) {
      await User.create({
        name: u.name,
        email: u.email,
        role: u.role,
        password: await bcrypt.hash(u.password, 10),
      });
      console.log("Created user:", u.email);
    } else {
      console.log("Already exists:", u.email);
    }
  }

  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
