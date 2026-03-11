const router = require("express").Router();
const prisma  = require("../config/prisma");
const { protect, role } = require("../middleware/auth.middleware");

// Get all colleges (public — used by InstitutionScreen)
router.get("/", async (req, res) => {
  try {
    const { state, type, search } = req.query;
    const colleges = await prisma.college.findMany({
      where: {
        isActive: true,
        ...(state  && { state }),
        ...(type   && { type }),
        ...(search && { name: { contains: search, mode: "insensitive" } }),
      },
      orderBy: { name: "asc" }
    });
    res.json(colleges);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const college = await prisma.college.findUnique({
      where: { id: parseInt(req.params.id) },
      include: { _count: { select: { users: true } } }
    });
    res.json(college);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
