const router = require("express").Router();
const ctrl   = require("../controllers/certificate.controller");
const { protect, role } = require("../middleware/auth.middleware");
const { resumeUpload }  = require("../middleware/upload.middleware");

router.get("/",          protect, role("STUDENT"), ctrl.getAll);
router.post("/",         protect, role("STUDENT"), resumeUpload.single("certificate"), ctrl.upload);
router.put("/:id/verify",protect, role("FACULTY", "ADMIN"), ctrl.verify);
router.delete("/:id",    protect, role("STUDENT", "ADMIN"), ctrl.remove);

module.exports = router;
