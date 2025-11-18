// controllers/userController.js
import bcrypt from "bcryptjs";
import { User } from "../models/index.js";
import { canActorDeleteRole } from "../middleware/role.js";

/**
 * GET /api/users
 * Admin & Manager can view users (Admin typically uses UI to manage).
 */
export const listUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ["id", "name", "email", "role", "createdAt", "updatedAt"],
      order: [["createdAt", "DESC"]],
    });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * POST /api/users
 * Admin creates manager or sales only.
 */
export const createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: "Missing fields" });
    }
    if (!["manager", "sales"].includes(role)) {
      return res.status(400).json({ message: "Invalid role (only manager or sales allowed)" });
    }
    const exists = await User.findOne({ where: { email } });
    if (exists) return res.status(400).json({ message: "Email already exists" });

    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hash, role });

    res.json({ id: user.id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * PUT /api/users/:id
 * Admin only
 */
export const updateUser = async (req, res) => {
  try {
    const id = req.params.id;
    const { name, email, role, password } = req.body;

    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (role && !["admin", "manager", "sales"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const updates = {};
    if (name) updates.name = name;
    if (email) updates.email = email;
    if (role) updates.role = role;
    if (password) updates.password = await bcrypt.hash(password, 10);

    await user.update(updates);

    res.json({ message: "User updated", user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * DELETE /api/users/:id
 * Admin cannot delete another admin (safety).
 * Manager can delete only sales.
 */
export const deleteUser = async (req, res) => {
  try {
    const actor = req.user; // { id, role }
    const targetId = req.params.id;
    if (!actor) return res.status(401).json({ message: "Unauthorized" });

    const target = await User.findByPk(targetId);
    if (!target) return res.status(404).json({ message: "User not found" });

    const allowed = canActorDeleteRole(actor.role, target.role);
    if (!allowed) {
      return res.status(403).json({ message: "Insufficient permissions to delete this user" });
    }

    await target.destroy();
    res.json({ message: "User deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
