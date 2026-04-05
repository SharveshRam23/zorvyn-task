const router       = require("express").Router();
const authenticate = require("../middleware/authenticate");
const roleGuard    = require("../middleware/roleGuard");
const userCtrl     = require("../controllers/user.controller");

// All user management routes are ADMIN only
router.use(authenticate, roleGuard("ADMIN"));

router.get("/",                userCtrl.getAllUsers);
router.patch("/:id/role",      userCtrl.updateRole);
router.patch("/:id/status",    userCtrl.updateStatus);

module.exports = router;
