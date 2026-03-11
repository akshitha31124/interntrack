const prisma = require("../config/prisma");

// ─── DASHBOARD STATS ─────────────────────────────────────────────────────────
exports.getStats = async (req, res) => {
  try {
    const [colleges, students, companies, internships, applications, pendingCompanies] = await Promise.all([
      prisma.college.count(),
      prisma.student.count(),
      prisma.company.count({ where: { verified: true } }),
      prisma.internship.count({ where: { isActive: true } }),
      prisma.application.count(),
      prisma.company.count({ where: { verified: false } }),
    ]);

    // Applications by status
    const appsByStatus = await prisma.application.groupBy({
      by: ["status"],
      _count: { status: true }
    });

    res.json({
      colleges, students, companies, internships, applications, pendingCompanies,
      appsByStatus: appsByStatus.reduce((acc, a) => ({ ...acc, [a.status]: a._count.status }), {})
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── MANAGE COLLEGES ─────────────────────────────────────────────────────────
exports.getColleges = async (req, res) => {
  try {
    const { search, state, type, page = 1, limit = 50 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const where = {
      ...(search && { name: { contains: search, mode: "insensitive" } }),
      ...(state  && { state }),
      ...(type   && { type }),
    };
    const [colleges, total] = await Promise.all([
      prisma.college.findMany({
        where,
        include: { _count: { select: { users: true } } },
        orderBy: { name: "asc" },
        skip, take: parseInt(limit)
      }),
      prisma.college.count({ where })
    ]);
    res.json({ colleges, total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.addCollege = async (req, res) => {
  try {
    const college = await prisma.college.create({ data: req.body });
    res.status(201).json(college);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── MANAGE USERS ─────────────────────────────────────────────────────────────
exports.getUsers = async (req, res) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const where = {
      ...(role   && { role }),
      ...(search && {
        OR: [
          { name:  { contains: search, mode: "insensitive" } },
          { email: { contains: search, mode: "insensitive" } }
        ]
      })
    };
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true, college: true },
        orderBy: { createdAt: "desc" },
        skip, take: parseInt(limit)
      }),
      prisma.user.count({ where })
    ]);
    res.json({ users, total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.toggleUser = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: parseInt(req.params.id) } });
    const updated = await prisma.user.update({
      where: { id: parseInt(req.params.id) },
      data: { isActive: !user.isActive }
    });
    res.json({ message: `User ${updated.isActive ? "activated" : "deactivated"}`, user: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── COMPANY APPROVALS ────────────────────────────────────────────────────────
exports.getPendingCompanies = async (req, res) => {
  try {
    const companies = await prisma.company.findMany({
      where: { verified: false },
      include: { user: { select: { name: true, email: true, createdAt: true } } }
    });
    res.json(companies);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.verifyCompany = async (req, res) => {
  try {
    const company = await prisma.company.update({
      where: { id: parseInt(req.params.id) },
      data: { verified: true },
      include: { user: true }
    });

    await prisma.notification.create({
      data: {
        userId: company.userId,
        icon: "✅",
        bg: "#ECFDF5",
        title: "Company Verified!",
        message: `${company.companyName} has been approved on InternTrack.`
      }
    });

    const io = req.app.get("io");
    io.to(`user_${company.userId}`).emit("notification", {
      title: "Company Verified!",
      message: "Your company profile has been approved."
    });

    res.json(company);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── MONITOR INTERNSHIPS ──────────────────────────────────────────────────────
exports.getInternships = async (req, res) => {
  try {
    const internships = await prisma.internship.findMany({
      include: {
        company: true,
        _count: { select: { applications: true } }
      },
      orderBy: { createdAt: "desc" }
    });
    res.json(internships);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── SYSTEM REPORTS ───────────────────────────────────────────────────────────
exports.getReports = async (req, res) => {
  try {
    const [
      totalStudents,
      totalInternships,
      totalApplications,
      selectedApplications,
      topDomains,
      topCompanies
    ] = await Promise.all([
      prisma.student.count(),
      prisma.internship.count(),
      prisma.application.count(),
      prisma.application.count({ where: { status: "SELECTED" } }),
      prisma.internship.groupBy({ by: ["domain"], _count: { domain: true }, orderBy: { _count: { domain: "desc" } }, take: 5 }),
      prisma.application.groupBy({ by: ["internshipId"], _count: { internshipId: true }, orderBy: { _count: { internshipId: "desc" } }, take: 5 }),
    ]);

    res.json({
      totalStudents,
      totalInternships,
      totalApplications,
      placementRate: totalApplications > 0
        ? `${Math.round((selectedApplications / totalApplications) * 100)}%`
        : "0%",
      topDomains,
      topCompanies,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
