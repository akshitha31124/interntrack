const router = require("express").Router();
const prisma  = require("../config/prisma");
const { protect, role } = require("../middleware/auth.middleware");

const isCompany = [protect, role("COMPANY")];

// Company profile
router.get("/profile", ...isCompany, async (req, res) => {
  try {
    const company = await prisma.company.findUnique({
      where: { userId: req.user.id },
      include: {
        user: { select: { name: true, email: true } },
        internships: { include: { _count: { select: { applications: true } } } },
        ratings: true
      }
    });
    res.json(company);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/profile", ...isCompany, async (req, res) => {
  try {
    const company = await prisma.company.update({
      where: { userId: req.user.id },
      data: req.body
    });
    res.json(company);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all applicants for this company
router.get("/applicants", ...isCompany, async (req, res) => {
  try {
    const company = await prisma.company.findUnique({ where: { userId: req.user.id } });
    const { status, internshipId } = req.query;

    const applicants = await prisma.application.findMany({
      where: {
        internship: { companyId: company.id },
        ...(status       && { status }),
        ...(internshipId && { internshipId: parseInt(internshipId) }),
      },
      include: {
        student: {
          include: {
            user: { select: { name: true, email: true, college: true } }
          }
        },
        internship: true
      },
      orderBy: [{ matchScore: "desc" }, { appliedAt: "desc" }]
    });
    res.json(applicants);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update application status
router.put("/applicants/:id/status", ...isCompany, async (req, res) => {
  try {
    const { status } = req.body;
    const application = await prisma.application.update({
      where: { id: parseInt(req.params.id) },
      data: { status },
      include: { student: { include: { user: true } }, internship: true }
    });

    // Notify student
    const msgs = {
      REVIEW: "Your application is under review.",
      SHORTLISTED: "🎉 You've been shortlisted!",
      SELECTED: "🎊 Congratulations! You've been selected!",
      REJECTED: "Your application was not selected this time."
    };

    await prisma.notification.create({
      data: {
        userId:  application.student.userId,
        icon:    status === "SELECTED" ? "🎊" : "📋",
        bg:      status === "SELECTED" ? "#ECFDF5" : "#EFF6FF",
        title:   `Application ${status}`,
        message: msgs[status] || `Status updated to ${status}`
      }
    });

    const io = req.app.get("io");
    io.to(`user_${application.student.userId}`).emit("notification", {
      title: `Application ${status}`, message: msgs[status]
    });

    res.json(application);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
