import authRoutes from "./api/userAuth.js";
import todoRoutes from "./api/todos.js";
import express from "express";
import cors from "cors";

import path from "path"; // 🚀 [추가] 물리 경로 결합을 위한 Node.js 내장 모듈
import { fileURLToPath } from "url"; // 🚀 [추가] ES 모듈 환경에서 __dirname 구현용

//반드시 db 인스턴스를 호출해야 함
import db from "./config/db.js";
const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json());
app.use(cors()); // React(5173)와의 통신을 위해 허용

app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.use("/api/auth", authRoutes);
app.use("/api/todos", todoRoutes);

//최초 실행 todo_tracks 입력
async function initializeDefaultSettings() {
  try {
    // 1. 현재 테이블에 데이터가 존재하는지 먼저 카운트합니다.
    const [rows] = await db.query("SELECT COUNT(*) as count FROM todo_track");
    const totalCount = rows[0].count;

    // 2. 데이터가 0개일 때만 초기 세팅 진입
    if (totalCount === 0) {
      console.log("🌱 테이블이 비어있어 8개의 기본 세팅값을 주입합니다...");

      // 3. 주입할 8개의 세팅 데이터를 이중 배열 형태로 준비합니다.
      // [컬럼1에_들어갈_값, 컬럼2에_들어갈_값]
      const defaultSettings = [
        ["mon", "월요일", 1],
        ["tue", "화요일", 2],
        ["wed", "수요일", 3],
        ["thu", "목요일", 4],
        ["fri", "금요일", 5],
        ["sat", "토요일", 6],
        ["sun", "일요일", 7],
        ["epic", "주간 목표", 8],
      ];

      // 4. mysql2 패키지의 플레이스홀더(?) 문법을 사용하여 배열을 한 번에 전달합니다.
      // 대괄호로 한 번 더 감싸서 [[값1, 값2], [값3, 값4], ...] 형태로 넘겨야 다중 행으로 인식됩니다.
      await db.query(
        "INSERT INTO todo_track (id, track_name, display_order ) VALUES ?",
        [defaultSettings],
      );

      console.log("✅ 8개의 기본 세팅값 주입이 성공적으로 완료되었습니다.");
    } else {
      console.log("ℹ️ 이미 세팅 데이터가 존재하므로 초기화를 건너뜁니다.");
    }
  } catch (err) {
    console.error("❌ 기본 세팅값 초기화 중 오류 발생:", err.message);
  }
}

// 서버 구동
app.listen(4000, () => {
  console.log("🚀 티끌 백엔드 서버가 4000번 포트에서 실행 중입니다.");
  initializeDefaultSettings();
});
