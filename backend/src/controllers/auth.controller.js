const bcrypt = require("bcryptjs");
const jwt    = require("jsonwebtoken");
const prisma = require("../config/prisma");

const generateToken = (user) =>
  jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );

// ─── REGISTER ────────────────────────────────────────────────────────────────
exports.register = async (req, res) => {
  try {
    const {
      name, email, password, role, collegeId,
      // Student fields
      rollNo, department, year,
      // Faculty fields
      designation,
      // Company fields
      companyName, industry, location
    } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: "Name, email, password and role are required" });
    }

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) return res.status(400).json({ error: "Email already registered" });

    const hash = await bcrypt.hash(password, 12);
    const r    = role.toUpperCase();

    const user = await prisma.user.create({
      data: {
        name, email,
        password: hash,
        role: r,
        collegeId: collegeId ? parseInt(collegeId) : null,

        ...(r === "STUDENT" && {
          student: {
            create: {
              rollNo: rollNo || `STU${Date.now()}`,
              department: department || "CSE",
              year: parseInt(year) || 1,
              skills: []
            }
          }
        }),

        ...(r === "FACULTY" && {
          faculty: {
            create: {
              department: department || "CSE",
              designation: designation || "Assistant Professor"
            }
          }
        }),

        ...(r === "COMPANY" && {
          company: {
            create: {
              companyName: companyName || name,
              industry: industry || "Technology",
              location: location || "India",
              verified: false
            }
          }
        }),
      },
      include: { student: true, faculty: true, company: true, college: true }
    });

    // Send welcome notification
    await prisma.notification.create({
      data: {
        userId: user.id,
        icon: "🎉",
        bg: "#ECFDF5",
        title: "Welcome to InternTrack!",
        message: `Hi ${name}, your ${r.toLowerCase()} account is ready.`,
      }
    });

    const token = generateToken(user);
    res.status(201).json({
      token,
      user: {
        id: user.id, name: user.name, email: user.email,
        role: user.role, college: user.college,
        profile: user.student || user.faculty || user.company
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── LOGIN ────────────────────────────────────────────────────────────────────
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: "Email and password are required" });

    const user = await prisma.user.findUnique({
      where: { email },
      include: { student: true, faculty: true, company: true, college: true }
    });

    if (!user) return res.status(404).json({ error: "No account found with this email" });
    if (!user.isActive) return res.status(401).json({ error: "Account is deactivated" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: "Incorrect password" });

    const token = generateToken(user);
    res.json({
      token,
      user: {
        id: user.id, name: user.name, email: user.email,
        role: user.role, college: user.college,
        profile: user.student || user.faculty || user.company
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── GET CURRENT USER ─────────────────────────────────────────────────────────
exports.me = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: { student: true, faculty: true, company: true, college: true },
    });
    const { password, ...safeUser } = user;
    res.json(safeUser);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── CHANGE PASSWORD ──────────────────────────────────────────────────────────
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });

    const valid = await bcrypt.compare(currentPassword, user.password);
    if (!valid) return res.status(401).json({ error: "Current password is incorrect" });

    const hash = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({ where: { id: req.user.id }, data: { password: hash } });
    res.json({ message: "Password changed successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
