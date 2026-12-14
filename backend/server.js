import express from "express";
import cors from "cors";
import "dotenv/config";
import authRoutes from "./routes/auth.js";
import requireAuth from "./middleware/auth.js";
import prisma from "./prisma.js";
import habitRoutes from "./routes/habits.js";
import completionRoutes from "./routes/completions.js";
import bcrypt from "bcryptjs";

const app  = express();


app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json()) // this one allow to parse the json body into req.body

app.use("/api/auth", authRoutes);
app.get("/api/me", requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.userId },
    select: { id: true, email: true, username: true, xp: true, level: true },
  });
  res.json(user);
});
app.put("/api/me", requireAuth, async (req, res) => {
  try {
    const { username } = req.body;
    if (!username || !username.trim()) {
      return res.status(400).json({ error: "Username is required" });
    }
    const user = await prisma.user.update({
      where: { id: req.userId },
      data: { username: username.trim() },
      select: { id: true, email: true, username: true, xp: true, level: true },
    });
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});
app.put("/api/me/password", requireAuth, async (req, res) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }
    const hashed = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: req.userId },
      data: { password: hashed },
    });
    res.json({ message: "Password updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});
app.use("/api/habits", habitRoutes);

app.get("/api/health", (req,res) => {
    res.json({status: "OK"})
})
app.use("/api/completions", completionRoutes);

const PORT  = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`server running on port ${PORT}`))