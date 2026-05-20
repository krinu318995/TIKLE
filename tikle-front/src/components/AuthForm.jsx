// src/components/AuthForm.jsx
import React, { useState } from "react";
import axios from "axios";
import styles from "./AuthForm.module.css"; // 🚀 지저분한 스타일 파일 원격 로드

// 부모(App.jsx)가 준 스위치(setToken)와 공통 주소(API_URL)를 Props로 정직하게 받아옵니다.
function AuthForm({ setToken, API_URL }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [message, setMessage] = useState("");

  // 🟢 로그인 / 회원가입 통합 핸들러 함수 완전히 본인방으로 이주
  const handleAuth = async (e) => {
    e.preventDefault();
    setMessage(""); // 에러 메시지 초기화

    // 백엔드 정석 관문 주소 매싱 (/api/auth/signup 또는 /api/auth/login)
    const url = isSignup ? `${API_URL}/auth/signup` : `${API_URL}/auth/login`;
    const payload = isSignup
      ? { email, password, nickname }
      : { email, password };

    try {
      const response = await axios.post(url, payload);

      if (isSignup) {
        alert("회원 가입이 완료되었습니다. 🌱");
        setIsSignup(false); // 회원가입 성공 시 로그인 폼으로 스위칭
      } else {
        const { token, user } = response.data;

        // 🚀 [핵심 방어선] 백엔드가 리턴한 진짜 토큰이 정상 감지될 때만 진입을 허용합니다!
        if (token && token !== "undefined") {
          localStorage.setItem("token", token);
          localStorage.setItem("nickname", user.nickname);

          // 부모(App.jsx)의 token 상태값을 갱신하여 메인 워크스페이스 화면을 개방시킵니다.
          setToken(token);
          alert(`${user.nickname}님, 오늘의 티끌을 모으러 가보시죠! 🌱`);
        } else {
          setMessage("인증 토큰을 수집하지 못했습니다. 다시 시도해 주세요.");
        }
      }
    } catch (err) {
      console.error("인증 에러 상세:", err);
      // 🟢 비밀번호가 틀리거나 유저가 없으면 백엔드가 뱉은 400 에러 멘트가 여기에 정확히 걸립니다!
      setMessage(
        err.response?.data?.message || "인증 처리 중 서버 에러가 발생했습니다.",
      );
    }
  };

  return (
    <div className={styles.container}>
      {/* 헤더 구역 */}
      <div className={styles.header}>
        <span className={styles.icon}>🌱</span>
        <h2 className={styles.title}>
          Tikle {isSignup ? "회원가입" : "로그인"}
        </h2>
        <p className={styles.subtitle}>
          {isSignup
            ? "티끌 모아 태산을 시작해 보세요"
            : "오늘의 티끌을 모으러 오셨나요?"}
        </p>
      </div>

      {/* 입력 폼 구역 */}
      <form onSubmit={handleAuth} className={styles.form}>
        <div className={styles.inputGroup}>
          <label className={styles.label}>이메일 계정</label>
          <input
            type="email"
            placeholder="example@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className={styles.input}
          />
        </div>

        <div className={styles.inputGroup}>
          <label className={styles.label}>비밀번호</label>
          <input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className={styles.input}
          />
        </div>

        {isSignup && (
          <div className={styles.inputGroup}>
            <label className={styles.label}>닉네임</label>
            <input
              type="text"
              placeholder="이름"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              required
              className={styles.input}
            />
          </div>
        )}

        <button type="submit" className={styles.submitButton}>
          {isSignup ? "가입하기" : "로그인"}
        </button>
      </form>

      {/* 서버 에러 메시지 출력 구역 */}
      {message && <p className={styles.errorMessage}>{message}</p>}

      {/* 모드 전환 하단 구역 */}
      <div className={styles.footer}>
        <button
          onClick={() => setIsSignup(!isSignup)}
          className={styles.toggleButton}
        >
          {isSignup
            ? "이미 계정이 있으신가요? 로그인하기"
            : "계정이 없으신가요? 회원가입하기"}
        </button>
      </div>
    </div>
  );
}

export default AuthForm;
