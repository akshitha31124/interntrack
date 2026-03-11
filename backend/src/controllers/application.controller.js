const prisma = require("../config/prisma");

// ─── GET ALL APPLICATIONS FOR A COMPANY ──────────────────────────────────────
exports.getCompanyApplications = async (req, res) => {
  try {
    const company = await prisma.company.findUnique({ where: { userId: req.user.id } });
    if (!company) return res.status(403).json({ error: "Company profile required" });

    const { status, internshipId } = req.query;
    const applications = await prisma.application.findMany({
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
      orderBy: { appliedAt: "desc" }
    });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── UPDATE APPLICATION STATUS (company) ─────────────────────────────────────
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ["APPLIED", "REVIEW", "SHORTLISTED", "REJECTED", "SELECTED"];
    if (!validStatuses.includes(status))
      return res.status(400).json({ error: `Status must be one of: ${validStatuses.join(", ")}` });

    const application = await prisma.application.update({
      where: { id: parseInt(req.params.id) },
      data: { status },
      include: { student: { include: { user: true } }, internship: true }
    });

    // Notify the student
    const statusMessages = {
      REVIEW:      "Your application is under review.",
      SHORTLISTED: "🎉 Great news! You've been shortlisted.",
      REJECTED:    "Your application was not selected this time.",
      SELECTED:    "🎊 Congratulations! You've been selected!"
    };

    await prisma.notification.create({
      data: {
        userId:  application.student.userId,
        icon:    status === "SELECTED" ? "🎊" : status === "SHORTLISTED" ? "⭐" : "📋",
        bg:      status === "SELECTED" ? "#ECFDF5" : status === "REJECTED" ? "#FEF2F2" : "#EFF6FF",
        title:   `Application ${status.charAt(0) + status.slice(1).toLowerCase()}`,
        message: `${statusMessages[status] || ""} (${application.internship.role})`
      }
    });

    // Real-time emit
    const io = req.app.get("io");
    io.to(`user_${application.student.userId}`).emit("notification", {
      title:   `Application ${status}`,
      message: statusMessages[status]
    });

    res.json(application);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── FACULTY: GET ALL STUDENTS TO VALIDATE ────────────────────────────────────
exports.getFacultyStudents = async (req, res) => {
  try {
    const faculty = await prisma.faculty.findUnique({ where: { userId: req.user.id } });
    if (!faculty) return res.status(403).json({ error: "Faculty profile required" });

    // Get students from same college
    const students = await prisma.student.findMany({
      where: { user: { collegeId: req.user.collegeId } },
      include: {
        user: { select: { name: true, email: true, college: true } },
        applications: {
          where: { status: { in: ["SHORTLISTED", "SELECTED"] } },
          include: { internship: { include: { company: true } } }
        },
        certificates: true
      }
    });
    res.json(students);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
