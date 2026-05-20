// src/App.jsx
import { useState } from "react";
import AuthForm from "./components/AuthForm";
import TodoBoard from "./components/todoBoard/TodoBoard";
import CardFeed from "./components/CardFeed";
import "./App.css";

const API_URL = "http://localhost:4000/api";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  // alert(token );
  if (!token) {
    return <AuthForm setToken={setToken} API_URL={API_URL} />;
  }

  return (
    <div className="workspaceWrapper">
      <div className="mainContainer">
        {/* 헤더 영역 */}
        <header className="headerZone">
          <div className="logoZone">
            <span style={{ fontSize: "24px" }}>🌱</span>
            <h1 className="logoTitle">Tikle Workspace</h1>
          </div>
          <button onClick={() => setToken("")} className="logoutBtn">
            로그아웃
          </button>
        </header>

        {/* 메인 뷰 스페이스 분할 구역 */}
        <div className="contentLayoutGrid">
          {/* 🚀 완결형 칸반 보드 영역 (내부 독립 호출로 안전 구동 보장) */}
          <TodoBoard />

          {/* 우측 소형 피드 영역 */}
          <CardFeed cards={[]} />
        </div>
      </div>
    </div>
  );
}

export default App;
