// routes/userRoutes.js
import express from "express";
import { auth } from "../middleware/auth.js";
import { allowRoles } from "../middleware/role.js";
import { listUsers, createUser, updateUser, deleteUser } from "../controllers/userController.js";

const userRoutes = express.Router();

userRoutes.get("/", auth, allowRoles("admin", "manager"), listUsers);
userRoutes.post("/", auth, allowRoles("admin"), createUser);
userRoutes.put("/:id", auth, allowRoles("admin"), updateUser);
userRoutes.delete("/:id", auth, deleteUser); // delete will enforce RBAC inside controller

export default userRoutes;
