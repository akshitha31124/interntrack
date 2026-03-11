const prisma = require("../config/prisma");

// ─── GET ALL (with filters matching frontend Browse page) ─────────────────────
exports.getAll = async (req, res) => {
  try {
    const { domain, mode, type, search, page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {
      isActive: true,
      ...(domain && { domain }),
      ...(mode   && { mode }),
      ...(type   && { type }),
      ...(search && {
        OR: [
          { role:        { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
        ]
      }),
    };

    const [internships, total] = await Promise.all([
      prisma.internship.findMany({
        where,
        include: {
          company: { include: { user: { select: { name: true, email: true } } } },
          _count:  { select: { applications: true } }
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: parseInt(limit)
      }),
      prisma.internship.count({ where })
    ]);

    res.json({
      internships,
      pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / parseInt(limit)) }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── GET ONE ──────────────────────────────────────────────────────────────────
exports.getOne = async (req, res) => {
  try {
    const internship = await prisma.internship.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        company: true,
        applications: {
          include: { student: { include: { user: { select: { name: true, email: true } } } } }
        }
      }
    });
    if (!internship) return res.status(404).json({ error: "Internship not found" });
    res.json(internship);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── CREATE (company only) ────────────────────────────────────────────────────
exports.create = async (req, res) => {
  try {
    const company = await prisma.company.findUnique({ where: { userId: req.user.id } });
    if (!company) return res.status(403).json({ error: "Company profile required" });

    const { role, domain, mode, duration, stipend, type, openings, skills, description, deadline } = req.body;

    const internship = await prisma.internship.create({
      data: {
        companyId: company.id,
        role, domain, mode, duration, stipend, type,
        openings: parseInt(openings),
        skills: Array.isArray(skills) ? skills : skills.split(",").map(s => s.trim()),
        description,
        deadline: new Date(deadline)
      },
      include: { company: true }
    });

    res.status(201).json(internship);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── UPDATE ───────────────────────────────────────────────────────────────────
exports.update = async (req, res) => {
  try {
    const internship = await prisma.internship.update({
      where: { id: parseInt(req.params.id) },
      data: {
        ...req.body,
        ...(req.body.skills && {
          skills: Array.isArray(req.body.skills) ? req.body.skills : req.body.skills.split(",").map(s => s.trim())
        }),
        ...(req.body.deadline && { deadline: new Date(req.body.deadline) }),
        ...(req.body.openings && { openings: parseInt(req.body.openings) }),
      }
    });
    res.json(internship);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── DELETE (soft delete) ─────────────────────────────────────────────────────
exports.remove = async (req, res) => {
  try {
    await prisma.internship.update({
      where: { id: parseInt(req.params.id) },
      data: { isActive: false }
    });
    res.json({ message: "Internship removed successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── APPLY (student) ─────────────────────────────────────────────────────────
exports.apply = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(403).json({ error: "Student profile required" });

    const internshipId = parseInt(req.params.id);
    const internship   = await prisma.internship.findUnique({ where: { id: internshipId } });
    if (!internship) return res.status(404).json({ error: "Internship not found" });

    const existing = await prisma.application.findUnique({
      where: { studentId_internshipId: { studentId: student.id, internshipId } }
    });
    if (existing) return res.status(400).json({ error: "Already applied to this internship" });

    // Calculate match score based on matching skills
    const studentSkills   = student.skills.map(s => s.toLowerCase());
    const requiredSkills  = internship.skills.map(s => s.toLowerCase());
    const matchingSkills  = studentSkills.filter(s => requiredSkills.includes(s));
    const matchScore      = requiredSkills.length > 0
      ? Math.round((matchingSkills.length / requiredSkills.length) * 100)
      : 50;

    const application = await prisma.application.create({
      data: {
        studentId: student.id,
        internshipId,
        matchScore,
        coverLetter: req.body.coverLetter || null
      },
      include: { internship: { include: { company: true } } }
    });

    // Notify student
    await prisma.notification.create({
      data: {
        userId: req.user.id,
        icon: "📨",
        bg: "#EFF6FF",
        title: "Application Submitted!",
        message: `You applied for ${internship.role} at ${application.internship.company.companyName}`
      }
    });

    // Emit real-time notification
    const io = req.app.get("io");
    io.to(`user_${req.user.id}`).emit("notification", {
      title: "Application Submitted!",
      message: `Your application for ${internship.role} was submitted`
    });

    res.status(201).json(application);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── GET AI RECOMMENDATIONS (match internships to student skills) ─────────────
exports.getRecommendations = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    if (!student) return res.status(404).json({ error: "Student not found" });

    const internships = await prisma.internship.findMany({
      where: { isActive: true },
      include: { company: true }
    });

    const studentSkills = student.skills.map(s => s.toLowerCase());

    const recommendations = internships.map(i => {
      const required = i.skills.map(s => s.toLowerCase());
      const matched  = studentSkills.filter(s => required.includes(s));
      const score    = required.length > 0 ? Math.round((matched.length / required.length) * 100) : 30;
      return { ...i, matchScore: score, matchedSkills: matched };
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 10);

    res.json(recommendations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
