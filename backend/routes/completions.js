import express from "express";
import prisma from "../prisma.js";
import requireAuth from "../middleware/auth.js";
import { toDateString } from "../utils/habitStats.js";

const router = express.Router();
router.use(requireAuth);


router.get("/today", async (req, res) => {
  try {
    const today = new Date(toDateString(new Date()));
    const completions = await prisma.completion.findMany({
      where: { userId: req.userId, date: today },
      select: { habitId: true },
    });
    res.json(completions.map((c) => c.habitId));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});


router.get("/", async (req, res) => {
  try {
    const days = Math.min(Number(req.query.days) || 90, 365);
    const since = new Date(toDateString(new Date()));
    since.setDate(since.getDate() - days);

    const completions = await prisma.completion.findMany({
      where: { userId: req.userId, date: { gte: since } },
      select: { habitId: true, date: true },
      orderBy: { date: "asc" },
    });

    res.json(
      completions.map((c) => ({ habitId: c.habitId, date: toDateString(c.date) }))
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;