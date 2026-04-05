const { forbidden } = require("../utils/apiResponse");

/**
 * roleGuard — factory that returns a middleware allowing only specified roles.
 *
 * Usage:
 *   router.post("/", authenticate, roleGuard("ADMIN"), controller.create)
 *   router.get("/insights", authenticate, roleGuard("ANALYST", "ADMIN"), controller.insights)
 */
const roleGuard = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return forbidden(res, "Authentication required.");
    }

    if (!allowedRoles.includes(req.user.role)) {
      return forbidden(
        res,
        `Access denied. Required role(s): ${allowedRoles.join(", ")}. Your role: ${req.user.role}`
      );
    }

    next();
  };
};

module.exports = roleGuard;
