const router = require("express").Router();
const prisma  = require("../config/prisma");
const { protect, role } = require("../middleware/auth.middleware");

const isFaculty = [protect, role("FACULTY")];

// Get faculty profile
router.get("/profile", ...isFaculty, async (req, res) => {
  try {
    const faculty = await prisma.faculty.findUnique({
      where: { userId: req.user.id },
      include: { user: { include: { college: true } } }
    });
    res.json(faculty);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get students from same college to validate
router.get("/students", ...isFaculty, async (req, res) => {
  try {
    const students = await prisma.student.findMany({
      where: { user: { collegeId: req.user.collegeId } },
      include: {
        user: { select: { name: true, email: true } },
        applications: {
          include: { internship: { include: { company: true } } }
        },
        certificates: true
      }
    });
    res.json(students);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Submit mentor feedback
router.post("/feedback", ...isFaculty, async (req, res) => {
  try {
    const faculty = await prisma.faculty.findUnique({ where: { userId: req.user.id } });
    const { studentId, rating, feedback } = req.body;
    const fb = await prisma.mentorFeedback.create({
      data: { facultyId: faculty.id, studentId: parseInt(studentId), rating: parseInt(rating), feedback }
    });
    res.status(201).json(fb);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Validate student internship
router.post("/validate", ...isFaculty, async (req, res) => {
  try {
    const faculty = await prisma.faculty.findUnique({ where: { userId: req.user.id } });
    const { studentId, status, notes } = req.body;
    const validation = await prisma.studentValidation.create({
      data: { facultyId: faculty.id, studentId: parseInt(studentId), status, notes }
    });
    res.status(201).json(validation);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
