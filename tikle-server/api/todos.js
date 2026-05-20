import express from "express";
import db from "../config/db.js";
import authenticateToken from "../middleware/auth.js";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// 🚀 [인프라 정돈] 물리 파일 업로드 경로를 프로젝트 최상위 루트의 'uploads'로 조준합니다.
const uploadDir = path.join(__dirname, "../../uploads"); // routes 폴더 상위의 최상위 루트 디렉터리 조준
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// 🚀 [인프라 정돈] Multer 디스크 스토리지 보관 규칙 설정
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `todo-${Date.now()}${ext}`); // 파일명 중복을 피하기 위해 타임스탬프 링킹
  },
});

const upload = multer({ storage: storage });

router.get("/", authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    // 1. 유저의 투두 데이터를 수집합니다. (없으면 빈 배열 [] 이 들어옵니다.)
    const [todos] = await db.query("SELECT * FROM todos WHERE user_id = ?", [
      userId,
    ]);

    // 2. DB에 구축하신 todo_track 테이블을 display_order 순으로 정직하게 수집합니다. (무조건 8개 레코드가 나옵니다.)
    const [tracks] = await db.query(
      "SELECT * FROM todo_track ORDER BY display_order",
    );

    // 3. 전체 보관함 중 'epic'이 아닌 순수 요일 보관함들만 필터링합니다. (월~일 7개 확보)
    const dayTracks = tracks.filter((track) => track.id !== "epic");

    // 4. 각 보관함 안에 알맹이(todos)들을 매립해 줍니다.
    const dayTracksWithTodos = dayTracks.map((track) => ({
      ...track,
      // todos가 비어있더라도 filter 결과가 빈 배열([])이 될 뿐, track 자체는 항상 유지
      columnTodos: todos.filter((todo) => todo.track_id === track.id),
    }));

    // 주간 목표(epic)에 해당하는 투두만 추출
    const epicTodos = todos.filter((todo) => todo.track_id === "epic");

    return res.json({
      epicTodos, // 주간 목표 배열
      dayTracksWithTodos, // DB 기준 정렬된 월~일요일 트랙과 트랙 내 내용, 내용이 없는 빈 트랙이더라도 트랙은 그려짐
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "서버 오류" });
  }
});

// 주간 목표 및 매일 목표 생성
router.post("/", authenticateToken, async (req, res) => {
  const { title, track_id } = req.body;
  try {
    const [result] = await db.query(
      "INSERT INTO todos (user_id, title, track_id) VALUES ( ?, ?, ?)",
      [req.user.id, title, track_id],
    );
    console.log(req.user.id + " userID");
    res.status(201).json({ id: result.insertId, title, track_id });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "추가 실패" });
  }
});

// 목표 정보 수정: 목표 상태 변경 및 코멘트와 이미지 추가
router.put(
  "/:id",
  authenticateToken,
  upload.single("image"),
  async (req, res) => {
    const todoId = req.params.id;
    const userId = req.user.id;

    // req.body로 받는 모든 값
    const { is_completed, content, track_id } = req.body;

    let finalImageUrl = req.body.image_url;
    if (req.file) {
      finalImageUrl = `http://localhost:4000/uploads/${req.file.filename}`; //\tikle\uploads
    }

    try {
      //입력한 계획의 일정 변경
      if (track_id !== undefined && is_completed === undefined) {
        await db.query(
          "UPDATE todos SET track_id = ? WHERE id = ? AND user_id = ?",
          [track_id, todoId, userId],
        );
        console.log(
          `투두 ${todoId}번 항목이 ${track_id} 트랙으로 드래그 이동 완료되었습니다.`,
        );
      } else {
        // 상태 및 코멘트, 이미지 업로드
        const completedValue = is_completed !== undefined ? is_completed : 0;

        await db.query(
          "UPDATE todos SET is_completed = ?, image_url = ?, content = ? WHERE id = ? AND user_id = ?",
          [completedValue, finalImageUrl, content || "", todoId, userId],
        );
        console.log(
          `투두 ${todoId}번 항목의 상세 정보가 성공적으로 갱신되었습니다.`,
        );
      }

      return res.json({
        success: true,
        message: "정상적으로 업데이트되었습니다.",
      });
    } catch (err) {
      console.error("❌ 백엔드 PUT 쿼리 가동 중 크래시 발생:", err);
      return res.status(500).json({ message: "수정 실패" });
    }
  },
);

router.delete("/:id", authenticateToken, async (req, res) => {
  const { id } = req.params;

  try {
    const [deleteResult] = await db.query("DELETE FROM todos WHERE id = ?", [
      id,
    ]);

    // 정상 삭제 성공 피드백 반환
    return res.json({
      success: true,
      message: "성공적으로 삭제되었습니다.",
    });
  } catch (err) {
    console.error("투두 삭제 도중 서버 에러 발생:", err);
    return res.status(500).json({
      message: "서버 내부 오류로 인해 삭제에 실패했습니다.",
    });
  }
});

export default router;
