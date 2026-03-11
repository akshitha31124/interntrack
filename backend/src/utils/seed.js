const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding InternTrack database...\n");

  // ── Colleges (sample from all states) ────────────────────────────────────
  const colleges = await Promise.all([
    prisma.college.upsert({ where: { id: 1 }, update: {}, create: { name: "IIT Bombay", location: "Mumbai, Maharashtra", state: "Maharashtra", type: "IIT", students: 11500, color: "#1D4ED8", emoji: "🏆" } }),
    prisma.college.upsert({ where: { id: 2 }, update: {}, create: { name: "NIT Warangal", location: "Warangal, Telangana", state: "Telangana", type: "NIT", students: 5200, color: "#10B981", emoji: "🎓" } }),
    prisma.college.upsert({ where: { id: 3 }, update: {}, create: { name: "BITS Pilani Hyderabad", location: "Hyderabad, Telangana", state: "Telangana", type: "BITS", students: 4600, color: "#8B5CF6", emoji: "⭐" } }),
    prisma.college.upsert({ where: { id: 4 }, update: {}, create: { name: "JNTU Hyderabad", location: "Hyderabad, Telangana", state: "Telangana", type: "Private", students: 6800, color: "#7C3AED", emoji: "🔬" } }),
    prisma.college.upsert({ where: { id: 5 }, update: {}, create: { name: "VIT Vellore", location: "Vellore, Tamil Nadu", state: "Tamil Nadu", type: "Central", students: 25000, color: "#0EA5E9", emoji: "🏛️" } }),
  ]);
  console.log(`✅ ${colleges.length} colleges seeded`);

  // ── Demo Users ────────────────────────────────────────────────────────────
  const hash = await bcrypt.hash("demo123", 12);

  // Admin
  const admin = await prisma.user.upsert({
    where: { email: "admin@interntrack.com" },
    update: {},
    create: { name: "Admin", email: "admin@interntrack.com", password: hash, role: "ADMIN" }
  });

  // Student
  const studentUser = await prisma.user.upsert({
    where: { email: "arjun@student.com" },
    update: {},
    create: {
      name: "Arjun Sharma", email: "arjun@student.com", password: hash, role: "STUDENT", collegeId: 2,
      student: { create: { rollNo: "21CS001", department: "CSE", year: 3, cgpa: 8.9, skills: ["Python", "ML", "React", "TensorFlow"] } }
    }
  });

  // Faculty
  const facultyUser = await prisma.user.upsert({
    where: { email: "prof@college.com" },
    update: {},
    create: {
      name: "Dr. Ramesh Kumar", email: "prof@college.com", password: hash, role: "FACULTY", collegeId: 2,
      faculty: { create: { department: "CSE", designation: "Associate Professor" } }
    }
  });

  // Company
  const companyUser = await prisma.user.upsert({
    where: { email: "hr@google.com" },
    update: {},
    create: {
      name: "Google HR", email: "hr@google.com", password: hash, role: "COMPANY",
      company: { create: { companyName: "Google", industry: "Technology", location: "Bengaluru, India", verified: true, logo: "🔵", color: "#4285F4" } }
    },
    include: { company: true }
  });

  console.log("✅ Demo users seeded");
  console.log("   Student  → arjun@student.com  / demo123");
  console.log("   Faculty  → prof@college.com   / demo123");
  console.log("   Company  → hr@google.com      / demo123");
  console.log("   Admin    → admin@interntrack.com / demo123");

  // ── Internships ───────────────────────────────────────────────────────────
  const company = await prisma.company.findUnique({ where: { userId: companyUser.id } });

  const internships = await Promise.all([
    prisma.internship.create({ data: { companyId: company.id, role: "ML Engineer Intern", domain: "AI/ML", mode: "Remote", duration: "3 months", stipend: "₹60,000/mo", type: "Paid", openings: 5, skills: ["Python", "TensorFlow", "ML"], description: "Work on cutting-edge ML models for Search and Ads.", deadline: new Date("2025-12-31"), rating: 4.9 } }),
    prisma.internship.create({ data: { companyId: company.id, role: "SDE Intern", domain: "Software Dev", mode: "Hybrid", duration: "6 months", stipend: "₹55,000/mo", type: "Paid", openings: 8, skills: ["C++", "Algorithms", "System Design"], description: "Build scalable backend systems for Google Cloud.", deadline: new Date("2025-11-30"), rating: 4.8 } }),
    prisma.internship.create({ data: { companyId: company.id, role: "Data Science Intern", domain: "Data Science", mode: "Onsite", duration: "4 months", stipend: "₹50,000/mo", type: "Paid", openings: 4, skills: ["Python", "SQL", "Statistics"], description: "Analyse user behaviour and build recommendation systems.", deadline: new Date("2025-10-31"), rating: 4.7 } }),
  ]);
  console.log(`\n✅ ${internships.length} internships seeded`);

  // ── Sample Notifications ──────────────────────────────────────────────────
  const student = await prisma.student.findUnique({ where: { userId: studentUser.id } });
  await prisma.notification.createMany({
    data: [
      { userId: studentUser.id, icon: "📨", bg: "#EFF6FF", title: "Application Shortlisted!", message: "Google shortlisted you for ML Engineer Intern.", unread: true },
      { userId: studentUser.id, icon: "⏰", bg: "#FFFBEB", title: "Deadline Tomorrow",        message: "SDE Intern application closes soon.",          unread: true },
      { userId: studentUser.id, icon: "🌟", bg: "#F5F3FF", title: "New Match Found",           message: "3 internships match your Python & ML skills!", unread: false },
    ]
  });

  console.log("\n🎉 Database seeded successfully!\n");
}

main()
  .catch(e => { console.error("❌ Seed failed:", e); process.exit(1); })
  .finally(() => prisma.$disconnect());
