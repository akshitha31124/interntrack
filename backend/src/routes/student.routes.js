const router = require("express").Router();
const ctrl   = require("../controllers/student.controller");
const { protect, role } = require("../middleware/auth.middleware");
const { resumeUpload }  = require("../middleware/upload.middleware");

const isStudent = [protect, role("STUDENT")];

router.get("/profile",            ...isStudent, ctrl.getProfile);
router.put("/profile",            ...isStudent, ctrl.updateProfile);
router.post("/resume",            ...isStudent, resumeUpload.single("resume"), ctrl.uploadResume);
router.get("/applications",       ...isStudent, ctrl.getApplications);
router.get("/skill-gaps",         ...isStudent, ctrl.getSkillGaps);
router.post("/skill-gaps",        ...isStudent, ctrl.updateSkillGap);
router.get("/ratings",            ...isStudent, ctrl.getRatings);
router.post("/ratings",           ...isStudent, ctrl.rateCompany);
router.get("/calendar",           ...isStudent, ctrl.getCalendar);
router.post("/calendar",          ...isStudent, ctrl.addCalendarEvent);
router.delete("/calendar/:id",    ...isStudent, ctrl.deleteCalendarEvent);

module.exports = router;
