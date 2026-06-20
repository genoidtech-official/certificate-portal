require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nanoid = require("nanoid");
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ─── DB CONNECTION ───────────────────────────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB error:", err));

// ─── SCHEMAS ─────────────────────────────────────────────────────────────────
const AdminSchema = new mongoose.Schema({
  username: { type: String, unique: true },
  password: String,
});

const CertSchema = new mongoose.Schema({
  certId: { type: String, unique: true },
  recipientName: String,
  course: String,
  issueDate: String,
  issuedBy: { type: String, default: "Genoid Tech" },
  createdAt: { type: Date, default: Date.now },
});

const Admin = mongoose.model("Admin", AdminSchema);
const Certificate = mongoose.model("Certificate", CertSchema);

// ─── AUTH MIDDLEWARE ─────────────────────────────────────────────────────────
const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "No token provided" });
  try {
    req.admin = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
};

// ─── SEED ADMIN (runs once if no admin exists) ───────────────────────────────
async function seedAdmin() {
  const exists = await Admin.findOne({ username: process.env.ADMIN_USER || "admin" });
  if (!exists) {
    const hashed = await bcrypt.hash(process.env.ADMIN_PASS || "genoid@123", 10);
    await Admin.create({ username: process.env.ADMIN_USER || "admin", password: hashed });
    console.log("Default admin created:", process.env.ADMIN_USER || "admin");
  }
}
mongoose.connection.once("open", seedAdmin);

// ─── ROUTES ──────────────────────────────────────────────────────────────────

// Admin login
app.post("/api/login", async (req, res) => {
  const { username, password } = req.body;
  const admin = await Admin.findOne({ username });
  if (!admin || !(await bcrypt.compare(password, admin.password)))
    return res.status(401).json({ error: "Invalid credentials" });
  const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, { expiresIn: "8h" });
  res.json({ token });
});

// Issue certificate (admin only)
app.post("/api/certificates", auth, async (req, res) => {
  try {
    const { recipientName, course, issueDate } = req.body;
    if (!recipientName || !course || !issueDate)
      return res.status(400).json({ error: "All fields are required" });
    const certId = "GT-" + nanoid(8).toUpperCase();
    const cert = await Certificate.create({ certId, recipientName, course, issueDate });
    res.status(201).json(cert);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all certificates (admin only)
app.get("/api/certificates", auth, async (req, res) => {
  const certs = await Certificate.find().sort({ createdAt: -1 });
  res.json(certs);
});

// Delete certificate (admin only)
app.delete("/api/certificates/:certId", auth, async (req, res) => {
  await Certificate.findOneAndDelete({ certId: req.params.certId });
  res.json({ message: "Deleted" });
});

// Public verify
app.get("/api/verify/:certId", async (req, res) => {
  const cert = await Certificate.findOne({ certId: req.params.certId });
  if (!cert) return res.status(404).json({ error: "Certificate not found" });
  res.json(cert);
});

// Catch-all → serve frontend
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ─── START ───────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));