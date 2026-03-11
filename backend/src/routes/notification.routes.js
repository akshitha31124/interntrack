const router = require("express").Router();
const ctrl   = require("../controllers/notification.controller");
const { protect } = require("../middleware/auth.middleware");

router.get("/",            protect, ctrl.getAll);
router.put("/read-all",    protect, ctrl.markAllRead);
router.put("/:id/read",    protect, ctrl.markRead);
router.delete("/:id",      protect, ctrl.deleteOne);

module.exports = router;
