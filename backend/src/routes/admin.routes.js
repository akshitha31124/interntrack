const router = require("express").Router();
const ctrl   = require("../controllers/admin.controller");
const { protect, role } = require("../middleware/auth.middleware");

const isAdmin = [protect, role("ADMIN")];

router.get("/stats",                   ...isAdmin, ctrl.getStats);
router.get("/colleges",                ...isAdmin, ctrl.getColleges);
router.post("/colleges",               ...isAdmin, ctrl.addCollege);
router.get("/users",                   ...isAdmin, ctrl.getUsers);
router.put("/users/:id/toggle",        ...isAdmin, ctrl.toggleUser);
router.get("/companies/pending",       ...isAdmin, ctrl.getPendingCompanies);
router.put("/companies/:id/verify",    ...isAdmin, ctrl.verifyCompany);
router.get("/internships",             ...isAdmin, ctrl.getInternships);
router.get("/reports",                 ...isAdmin, ctrl.getReports);

module.exports = router;
