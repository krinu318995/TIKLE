import express from "express";
import jwt from "jsonwebtoken";
import db from "../config/db.js";
import authenticateToken from "../middleware/auth.js";
import bcrypt from "bcrypt";

const router = express.Router();
const JWT_KEY = process.env.JWT_KEY;
//회원가입
router.post("/signup", async (req, res) => {
  const { email, password, nickname } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    await db.query(
      "INSERT INTO users (email, password, nickname) VALUES (?, ?, ?)",
      [email, hashedPassword, nickname],
    );
    res.status(201).json({ message: "회원가입 성공" });
  } catch (err) {
    res
      .status(500)
      .json({ message: "이미 존재하는 이메일이거나 오류가 발생했습니다." });
  }
});

//로그인
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [
      email,
    ]);
    if (rows.length === 0)
      return res.status(400).json({ message: "유저를 찾을 수 없습니다." });

    const user = rows[0];
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword)
      return res.status(400).json({ message: "비밀번호가 일치하지 않습니다." });

    // 토큰 발급
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        nickname: user.nickname,
        team_name: user.team_name,
      },
      JWT_KEY,
      { expiresIn: "24h" },
    );
    res.json({
      token,
      user: {
        email: user.email,
        nickname: user.nickname,
        team_name: user.team_name,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "서버 오류" + err });
  }
});

//사용자 정보 수정
// router.put("/api/user/profile", authenticateToken, async (req, res) => {
//   const { nickname, newPassword } = req.body;
//   try {
//     if (newPassword) {
//       const hashedPassword = await bcrypt.hash(newPassword, 10);
//       await db.query(
//         "UPDATE users SET nickname = ?, password = ? WHERE id = ?",
//         [nickname, hashedPassword, req.user.id],
//       );
//     } else {
//       await db.query("UPDATE users SET nickname = ? WHERE id = ?", [
//         nickname,
//         req.user.id,
//       ]);
//     }
//     res.json({ message: "프로필이 수정되었습니다." });
//   } catch (err) {
//     res.status(500).json({ message: "수정 실패" });
//   }
// });

export default router;
