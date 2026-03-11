// calendar.routes.js
const calRouter = require("express").Router();
const sCtrl     = require("../controllers/student.controller");
const { protect, role } = require("../middleware/auth.middleware");
calRouter.get("/",       protect, role("STUDENT"), sCtrl.getCalendar);
calRouter.post("/",      protect, role("STUDENT"), sCtrl.addCalendarEvent);
calRouter.delete("/:id", protect, role("STUDENT"), sCtrl.deleteCalendarEvent);
module.exports = calRouter;
