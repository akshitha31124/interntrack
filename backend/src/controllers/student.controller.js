const prisma     = require("../config/prisma");
const cloudinary = require("../config/cloudinary");
const fs         = require("fs");

// ─── GET PROFILE ──────────────────────────────────────────────────────────────
exports.getProfile = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({
      where: { userId: req.user.id },
      include: {
        user: { include: { college: true } },
        certificates: true,
        skillGaps: true,
        ratings: { include: { company: true } }
      }
    });
    if (!student) return res.status(404).json({ error: "Student profile not found" });
    res.json(student);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── UPDATE PROFILE ───────────────────────────────────────────────────────────
exports.updateProfile = async (req, res) => {
  try {
    const { department, year, cgpa, skills, phone, linkedIn, github, about } = req.body;
    const student = await prisma.student.update({
      where: { userId: req.user.id },
      data: {
        ...(department && { department }),
        ...(year       && { year: parseInt(year) }),
        ...(cgpa       && { cgpa: parseFloat(cgpa) }),
        ...(skills     && { skills: Array.isArray(skills) ? skills : skills.split(",").map(s => s.trim()) }),
        ...(phone      && { phone }),
        ...(linkedIn   && { linkedIn }),
        ...(github     && { github }),
        ...(about      && { about }),
      }
    });
    res.json(student);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── UPLOAD RESUME ────────────────────────────────────────────────────────────
exports.uploadResume = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: "interntrack/resumes",
      resource_type: "raw",
      public_id: `resume_${req.user.id}_${Date.now()}`
    });

    // Delete local temp file
    fs.unlinkSync(req.file.path);

    const student = await prisma.student.update({
      where: { userId: req.user.id },
      data: { resumeUrl: result.secure_url, resumeName: req.file.originalname }
    });

    res.json({ resumeUrl: result.secure_url, resumeName: req.file.originalname, student });
  } catch (err) {
    if (req.file?.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res.status(500).json({ error: err.message });
  }
};

// ─── GET APPLICATIONS (student's own) ────────────────────────────────────────
exports.getApplications = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    const applications = await prisma.application.findMany({
      where: { studentId: student.id },
      include: {
        internship: {
          include: { company: { include: { user: { select: { name: true } } } } }
        }
      },
      orderBy: { appliedAt: "desc" }
    });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── SKILL GAP ANALYSIS ───────────────────────────────────────────────────────
exports.getSkillGaps = async (req, res) => {
  try {
    const student  = await prisma.student.findUnique({ where: { userId: req.user.id } });
    const skillGaps = await prisma.skillGap.findMany({ where: { studentId: student.id } });
    res.json(skillGaps);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateSkillGap = async (req, res) => {
  try {
    const student  = await prisma.student.findUnique({ where: { userId: req.user.id } });
    const { skill, currentLevel, targetLevel, domain, course, courseUrl } = req.body;

    const existing = await prisma.skillGap.findFirst({
      where: { studentId: student.id, skill }
    });

    const data = { skill, currentLevel: parseInt(currentLevel), targetLevel: parseInt(targetLevel), domain, course, courseUrl };

    const gap = existing
      ? await prisma.skillGap.update({ where: { id: existing.id }, data })
      : await prisma.skillGap.create({ data: { ...data, studentId: student.id } });

    res.json(gap);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── COMPANY RATINGS ─────────────────────────────────────────────────────────
exports.getRatings = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    const ratings = await prisma.companyRating.findMany({
      where: { studentId: student.id },
      include: { company: true }
    });
    res.json(ratings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.rateCompany = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    const { companyId, rating, review } = req.body;

    const existing = await prisma.companyRating.findUnique({
      where: { studentId_companyId: { studentId: student.id, companyId: parseInt(companyId) } }
    });

    const data = { rating: parseFloat(rating), review };
    const result = existing
      ? await prisma.companyRating.update({ where: { id: existing.id }, data })
      : await prisma.companyRating.create({
          data: { ...data, studentId: student.id, companyId: parseInt(companyId) }
        });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── CALENDAR ─────────────────────────────────────────────────────────────────
exports.getCalendar = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    const events  = await prisma.calendarEvent.findMany({
      where: { studentId: student.id },
      orderBy: { date: "asc" }
    });
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.addCalendarEvent = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    const { title, type, date, color } = req.body;
    const event = await prisma.calendarEvent.create({
      data: { studentId: student.id, title, type, date: new Date(date), color: color || "#1D4ED8" }
    });
    res.status(201).json(event);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteCalendarEvent = async (req, res) => {
  try {
    await prisma.calendarEvent.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: "Event deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
