// ─── application.routes.js ────────────────────────────────────────────────────
const appRouter = require("express").Router();
const appCtrl   = require("../controllers/application.controller");
const { protect, role } = require("../middleware/auth.middleware");

appRouter.get("/company",     protect, role("COMPANY"), appCtrl.getCompanyApplications);
appRouter.put("/:id/status",  protect, role("COMPANY", "ADMIN"), appCtrl.updateStatus);
appRouter.get("/faculty",     protect, role("FACULTY"), appCtrl.getFacultyStudents);

module.exports = appRouter;
