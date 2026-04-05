const router       = require("express").Router();
const authenticate = require("../middleware/authenticate");
const roleGuard    = require("../middleware/roleGuard");
const dashCtrl     = require("../controllers/dashboard.controller");

// All authenticated roles
router.get("/summary", authenticate, dashCtrl.getSummary);
router.get("/recent",  authenticate, dashCtrl.getRecent);

// ANALYST + ADMIN only (advanced insights)
router.get("/by-category", authenticate, roleGuard("ANALYST", "ADMIN"), dashCtrl.getByCategory);
router.get("/trends",      authenticate, roleGuard("ANALYST", "ADMIN"), dashCtrl.getTrends);

module.exports = router;
