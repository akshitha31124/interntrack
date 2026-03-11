// ─── auth.routes.js ───────────────────────────────────────────────────────────
const authRouter = require("express").Router();
const authCtrl   = require("../controllers/auth.controller");
const { protect } = require("../middleware/auth.middleware");

authRouter.post("/register",         authCtrl.register);
authRouter.post("/login",            authCtrl.login);
authRouter.get("/me",                protect, authCtrl.me);
authRouter.put("/change-password",   protect, authCtrl.changePassword);

module.exports = authRouter;
