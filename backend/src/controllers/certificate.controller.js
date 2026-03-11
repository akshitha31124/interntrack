const prisma     = require("../config/prisma");
const cloudinary = require("../config/cloudinary");
const fs         = require("fs");

exports.getAll = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    const certs   = await prisma.certificate.findMany({
      where: { studentId: student.id },
      orderBy: { createdAt: "desc" }
    });
    res.json(certs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.upload = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
    const { name, issuer, issuedDate } = req.body;

    let fileUrl = null;
    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "interntrack/certificates",
        resource_type: "raw"
      });
      fs.unlinkSync(req.file.path);
      fileUrl = result.secure_url;
    }

    const cert = await prisma.certificate.create({
      data: {
        studentId: student.id,
        name, issuer,
        issuedDate: new Date(issuedDate),
        fileUrl,
        verified: false
      }
    });
    res.status(201).json(cert);
  } catch (err) {
    if (req.file?.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res.status(500).json({ error: err.message });
  }
};

exports.verify = async (req, res) => {
  try {
    const cert = await prisma.certificate.update({
      where: { id: parseInt(req.params.id) },
      data: { verified: true }
    });

    // Notify student
    await prisma.notification.create({
      data: {
        userId: req.body.studentUserId,
        icon: "✅",
        bg: "#ECFDF5",
        title: "Certificate Verified!",
        message: `Your ${cert.name} certificate has been verified.`
      }
    });

    res.json(cert);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    await prisma.certificate.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: "Certificate deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
