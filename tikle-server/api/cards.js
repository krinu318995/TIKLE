import express from "express";
import db from "../config/db.js";
import authenticateToken from "../middleware/auth.js";

router.get("/cards", authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.query(`
            SELECT tc.*, u.nickname, u.team_name 
            FROM todo_cards tc
            JOIN users u ON tc.user_id = u.id
            ORDER BY tc.created_at DESC
        `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "피드 조회 실패" });
  }
});

// 카드 발행 (C)
router.post("/cards", authenticateToken, async (req, res) => {
  const { content, bg_color, emoji } = req.body;
  try {
    await db.query(
      "INSERT INTO todo_cards (user_id, content, bg_color, emoji) VALUES (?, ?, ?, ?)",
      [req.user.id, content, bg_color, emoji],
    );
    res.status(201).json({ message: "카드 발행 성공" });
  } catch (err) {
    res.status(500).json({ message: "카드 발행 실패" });
  }
});

export default router;
