// middleware/roles.js
export const allowRoles = (...allowed) => {
  return (req, res, next) => {
    if (!req.user || !allowed.includes(req.user.role)) {
      return res.status(403).json({ message: "Access denied" });
    }
    next();
  };
};

/**
 * Helper used by controllers: returns true if actor can delete targetRole
 */
export const canActorDeleteRole = (actorRole, targetRole) => {
  if (!actorRole) return false;
  if (actorRole === "admin") {
    // Admin cannot delete other admins (safety)
    return targetRole !== "admin";
  }
  if (actorRole === "manager") {
    return targetRole === "sales";
  }
  return false;
};
