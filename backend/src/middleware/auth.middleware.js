const jwt    = require("jsonwebtoken");
const prisma = require("../config/prisma");

// ─── PROTECT: verify JWT ──────────────────────────────────────────────────────
const protect = async (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer ")) {
    return res.status(401).json({ error: "No token — please log in" });
  }

  const token = auth.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true, name: true, email: true, role: true, isActive: true, collegeId: true }
    });

    if (!user)          return res.status(401).json({ error: "User no longer exists" });
    if (!user.isActive) return res.status(401).json({ error: "Account deactivated" });

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};

// ─── ROLE: restrict to specific roles ────────────────────────────────────────
const role = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({
      error: `Access denied. This route requires: ${roles.join(" or ")}`
    });
  }
  next();
};

module.exports = { protect, role };
