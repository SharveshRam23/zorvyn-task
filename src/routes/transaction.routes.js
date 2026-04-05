const router       = require("express").Router();
const authenticate = require("../middleware/authenticate");
const roleGuard    = require("../middleware/roleGuard");
const txCtrl       = require("../controllers/transaction.controller");

// All authenticated users can read
router.get("/",    authenticate, txCtrl.getAll);
router.get("/:id", authenticate, txCtrl.getById);

// Write operations — ADMIN only
router.post("/",    authenticate, roleGuard("ADMIN"), txCtrl.create);
router.patch("/:id", authenticate, roleGuard("ADMIN"), txCtrl.update);
router.delete("/:id", authenticate, roleGuard("ADMIN"), txCtrl.softDelete);

module.exports = router;
