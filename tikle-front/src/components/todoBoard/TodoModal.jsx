import React, { useState, useEffect } from "react";

import styles from "./TodoBoard.module.css";

function TodoModal({ todo, onClose, onSave }) {
  // 🚀 선택된 todo의 기존 값을 초기 스테이트로 안전하게 매핑합니다.
  const [status, setStatus] = useState(todo?.is_completed ? "done" : "todo");
  const [imageUrl, setImageUrl] = useState(todo?.image_url || "");
  const [comment, setComment] = useState(todo?.content || ""); // ERD의 content 컬럼 조준

  // 실제 파일 객체(바이너리 데이터)를 백엔드로 보낼 때를 대비해 담아두는 상태 변수입니다.
  const [selectedFile, setSelectedFile] = useState(null);

  // 🚀 로컬 컴퓨터에서 이미지를 선택했을 때 실행되는 파일 처리 핸들러
  const handleFileChange = (e) => {
    const file = e.target.files[0]; // 유저가 선택한 로컬 파일 낚아채기
    if (!file) return;

    setSelectedFile(file);

    // 💡 브라우저 메모리에 가상 주소를 생성하여, 로컬 이미지를 화면에 즉시 띄우는 마법의 함수입니다.
    const blobUrl = URL.createObjectURL(file);
    setImageUrl(blobUrl);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("id", todo.id);
    formData.append("is_completed", status === "done" ? 1 : 0);
    formData.append("content", comment);
    // onSave({
    //   id: todo.id,
    //   is_completed: status === "done" ? 1 : 0,
    //   image_url: imageUrl,
    //   content: comment,
    // });

    if (selectedFile) {
      // ⚠️ 백엔드의 upload.single("image")에 적어둔 문자열 키값인 "image"와 반드시 일치해야 합니다!
      formData.append("image", selectedFile);
    } else {
      // 새로운 파일을 선택하지 않았다면, 기존에 보관 중이던 이미지 URL 주소를 그대로 텍스트로 보냅니다.
      formData.append("image_url", imageUrl);
    }
    onSave(formData);
  };

  return (
    <div className={styles.modalBackdrop} onClick={onClose}>
      {/* 백드롭 클릭 시 닫히되, 본체 클릭 시 이벤트 전파 막기 */}
      <div className={styles.modalBox} onClick={(e) => e.stopPropagation()}>
        <p
          style={{
            margin: 0,
            fontSize: "14px",
            fontWeight: "700",
            color: "#495057",
          }}
        >
          {todo?.title}
        </p>

        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: "16px" }}
        >
          {/* 1. 상태 변경 라디오 버튼 */}
          <div>
            <label
              style={{
                display: "block",
                fontSize: "12px",
                color: "#868e96",
                marginBottom: "6px",
              }}
            >
              진행 상태
            </label>
            <div className={styles.radioGroup}>
              <label className={styles.radioLabel}>
                <input
                  type="radio"
                  name="todoStatus"
                  value="todo"
                  checked={status === "todo"}
                  onChange={() => setStatus("todo")}
                />
                진행 중
              </label>
              <label className={styles.radioLabel}>
                <input
                  type="radio"
                  name="todoStatus"
                  value="done"
                  checked={status === "done"}
                  onChange={() => setStatus("done")}
                />
                완료
              </label>
            </div>
          </div>

          {/* 2. 이미지 URL 입력창 */}
          <div>
            <label
              style={{
                display: "block",
                fontSize: "12px",
                color: "#868e96",
                marginBottom: "6px",
              }}
            >
              과제 인증샷
            </label>
            {/* <input
              type="file"
              accept="image/*"
              placeholder="https://example.com/image.png"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className={styles.modalInput}
            /> */}
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className={styles.modalInput}
              style={{ marginBottom: "10px" }}
            />

            {/* 🚀 중괄호{ }와 소괄호( )가 정확히 감싸고, 내부 div와 img 태그가 완벽히 닫혀야 합니다 */}
            {imageUrl && (
              <div
                style={{
                  width: "100%",
                  height: "150px",
                  borderRadius: "8px",
                  overflow: "hidden",
                  border: "1px solid #dee2e6",
                  background: "#f8f9fa",
                  display: "flex",
                  justifyContent: "center",
                  alignitems: "center",
                }}
              >
                <img
                  src={imageUrl}
                  alt="로컬 미리보기"
                  style={{
                    maxWidth: "100%",
                    maxHeight: "100%",
                    objectFit: "contain",
                  }}
                />
              </div>
            )}
          </div>

          {/* 3. 간단 코멘트 입력창 */}
          <div>
            <label
              style={{
                display: "block",
                fontSize: "12px",
                color: "#868e96",
                marginBottom: "6px",
              }}
            >
              코멘트
            </label>
            <textarea
              placeholder="오늘 실천한 내용에 대한 후기를 적어주세요..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className={styles.modalTextarea}
            />
          </div>

          {/* 4. 액션 버튼 그룹 */}
          <div className={styles.modalActions}>
            <button
              type="button"
              className={styles.cancelBtn}
              onClick={onClose}
            >
              취소
            </button>
            <button type="submit" className={styles.saveBtn}>
              저장
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TodoModal;
