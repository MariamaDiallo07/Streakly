import express from "express";
import prisma from "../prisma.js";
import requireAuth from "../middleware/auth.js";
import { calculateStreak, calculateRate, toDateString } from "../utils/habitStats.js";

const router = express.Router();

// every route in this file requires a valid token
router.use(requireAuth);

// GET /api/habits  -> list my habits
router.get("/", async (req, res) => {
  try {
    const habits = await prisma.habit.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: "asc" },
    });
    res.json(habits);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// POST /api/habits  -> create a habit
router.post("/", async (req, res) => {
  try {
    const { name, color } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: "Habit name is required" });
    }

    const habit = await prisma.habit.create({
      data: {
        name: name.trim(),
        color: color || undefined, // undefined = use the schema default
        userId: req.userId,
      },
    });
    res.status(201).json(habit);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// PUT /api/habits/:id  -> edit a habit
router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "Invalid habit id" });
    }

    const { name, color } = req.body;
    const data = {};
    if (name !== undefined) data.name = name.trim();
    if (color !== undefined) data.color = color;

    const result = await prisma.habit.updateMany({
      where: { id, userId: req.userId }, // only MY habit with this id
      data,
    });

    if (result.count === 0) {
      return res.status(404).json({ error: "Habit not found" });
    }

    const updated = await prisma.habit.findUnique({ where: { id } });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE /api/habits/:id  -> delete a habit
router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "Invalid habit id" });
    }

    const result = await prisma.habit.deleteMany({
      where: { id, userId: req.userId },
    });

    if (result.count === 0) {
      return res.status(404).json({ error: "Habit not found" });
    }

    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// POST /api/habits/:id/toggle  -> mark done / undo for today
router.post("/:id/toggle", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "Invalid habit id" });
    }

    // make sure the habit belongs to the logged-in user
    const habit = await prisma.habit.findFirst({
      where: { id, userId: req.userId },
    });
    if (!habit) {
      return res.status(404).json({ error: "Habit not found" });
    }

    const today = new Date(toDateString(new Date())); // today at 00:00 UTC

    const existing = await prisma.completion.findUnique({
      where: { habitId_date: { habitId: id, date: today } },
    });

    // do everything in one transaction: all steps succeed or none do
    const result = await prisma.$transaction(async (tx) => {
      let xpChange;
      if (existing) {
        await tx.completion.delete({ where: { id: existing.id } });
        xpChange = -10;
      } else {
        await tx.completion.create({
          data: { habitId: id, userId: req.userId, date: today },
        });
        xpChange = 10;
      }

      const user = await tx.user.findUnique({ where: { id: req.userId } });
      const newXp = Math.max(0, user.xp + xpChange);
      const updatedUser = await tx.user.update({
        where: { id: req.userId },
        data: { xp: newXp, level: Math.floor(newXp / 500) + 1 },
        select: { xp: true, level: true },
      });

      const completions = await tx.completion.findMany({
        where: { habitId: id },
        select: { date: true },
      });
      const dates = completions.map((c) => toDateString(c.date));

      const updatedHabit = await tx.habit.update({
        where: { id },
        data: { streak: calculateStreak(dates), rate: calculateRate(dates) },
      });

      return { done: !existing, habit: updatedHabit, user: updatedUser };
    });

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;