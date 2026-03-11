const router = require("express").Router();
const ctrl   = require("../controllers/internship.controller");
const { protect, role } = require("../middleware/auth.middleware");

router.get("/",                protect, ctrl.getAll);
router.get("/recommendations", protect, role("STUDENT"), ctrl.getRecommendations);
router.get("/:id",             protect, ctrl.getOne);
router.post("/",               protect, role("COMPANY"), ctrl.create);
router.put("/:id",             protect, role("COMPANY", "ADMIN"), ctrl.update);
router.delete("/:id",          protect, role("COMPANY", "ADMIN"), ctrl.remove);
router.post("/:id/apply",      protect, role("STUDENT"), ctrl.apply);

module.exports = router;
