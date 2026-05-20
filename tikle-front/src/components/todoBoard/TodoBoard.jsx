// src/components/TodoBoard/TodoBoard.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import TodoForm from "./TodoForm";
import TodoColumn from "./TodoColumn";
import TodoModal from "./TodoModal";
import styles from "./TodoBoard.module.css";
import { DragDropContext } from "@hello-pangea/dnd";

const API_URL = "http://localhost:4000/api";

function TodoBoard() {
  const [tracks, setTracks] = useState([]);
  const [todos, setTodos] = useState([]);
  const [epic, setEpic] = useState([]);
  const [activeTodo, setActiveTodo] = useState(null);
  const [newTodoText, setNewTodoText] = useState("");
  const [selectedParentColumn, setSelectedParentColumn] = useState("mon"); // 기본값 월요일
  const [selectedEpicId, setSelectedEpicId] = useState("");

  // 런타임 시점에 토큰을 낚아채는 인프라 함수
  const getFreshToken = () => localStorage.getItem("token");

  const fetchInitialData = async () => {
    try {
      const res = await axios.get(`${API_URL}/todos`, {
        headers: {
          Authorization: `Bearer ${getFreshToken()}`,
        },
      });

      setTracks(res.data.dayTracksWithTodos || []);
      setTodos(res.data.dayTracks || []);
      setEpic(res.data.epicTodos || []);
    } catch (err) {
      console.error("데이터 로드 실패", err);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  // 🚀 드래그 앤 드롭 완료 핸들러
  const handleDragEnd = async (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    )
      return;

    const todoId = Number(draggableId);
    const targetTrackId = destination.droppableId;

    try {
      await axios.put(
        `${API_URL}/todos/${todoId}`,
        {
          track_id: targetTrackId,
        },
        {
          headers: {
            Authorization: `Bearer ${getFreshToken()}`,
          },
        },
      );

      fetchInitialData();
    } catch (err) {
      console.error("일정 드래그 이동 실패:", err);
    }
  };

  const handleAddTodo = async (e) => {
    e.preventDefault();
    if (!newTodoText.trim()) return;

    try {
      await axios.post(
        `${API_URL}/todos`,
        {
          title: newTodoText,
          track_id: selectedParentColumn,
        },
        {
          headers: {
            Authorization: `Bearer ${getFreshToken()}`,
          },
        },
      );

      fetchInitialData();
      setNewTodoText("");
      setSelectedEpicId("");
    } catch (err) {
      alert("추가 실패" + err);
    }
  };

  // 계획 완료 상태 수정 모달
  const handleUpdateTodo = async (formData) => {
    try {
      const todoId = formData.get("id");

      await axios.put(`${API_URL}/todos/${todoId}`, formData, {
        headers: {
          Authorization: `Bearer ${getFreshToken()}`,
          "Content-Type": "multipart/form-data", // 멀티파트 헤더
        },
      });
      alert("저장되었습니다.");
      fetchInitialData();
    } catch (err) {
      alert("저장에 실패하였습니다.");
    }
  };

  //계획 삭제
  const handleDeleteTodo = async (todoId) => {
    if (!window.confirm("정말로 삭제하시겠습니까?")) return;

    try {
      await axios.delete(`${API_URL}/todos/${todoId}`, {
        headers: {
          Authorization: `Bearer ${getFreshToken()}`,
        },
      });

      // 삭제 성공 시 화면을 새로고침하여 리스트 동기화
      alert("삭제되었습니다.");
      fetchInitialData();
    } catch (err) {
      // 경고 메시지
      const errorMsg = err.response?.data?.message || "삭제에 실패했습니다.";
      alert(errorMsg);
    }
  };
  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className={styles.boardContainer}>
        {/* 🎯 1. 상위 핵심 목표 레이아웃 */}
        <div className={styles.epicSection}>
          <h4 className={styles.epicTitle}>🎯 이번 주 목표</h4>
          <div className={styles.epicBadgeContainer}>
            {epic.map((g) => (
              <div key={g.id} className={styles.epicBadge}>
                {g.title}
                {/**삭제버튼 */}
                <button
                  type="button"
                  className={styles.epicDeleteButton}
                  onClick={(e) => {
                    e.stopPropagation(); // 모달 팝업 등 다른 이벤트 간섭 차단
                    handleDeleteTodo(g.id); // 부모가 쥐고 있는 마스터 삭제 함수 가동
                  }}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* ➕ 2. 할 일 생성 폼 부품 */}
        <TodoForm
          handleAddTodo={handleAddTodo}
          newTodoText={newTodoText}
          setNewTodoText={setNewTodoText}
          selectedParentColumn={selectedParentColumn}
          setSelectedParentColumn={setSelectedParentColumn}
          selectedEpicId={selectedEpicId}
          setSelectedEpicId={setSelectedEpicId}
          goalTodos={todos}
          dayTracks={tracks}
        />

        {/* 위클리 보드 출력 트랙 */}
        <div className={styles.scrollTrack}>
          <div className={styles.flexTrack}>
            {tracks.map((track) => (
              <TodoColumn
                key={track.id}
                trackId={track.id}
                colTitle={track.track_name}
                columnTodos={track.columnTodos || []}
                onTodoClick={setActiveTodo}
                onDeleteTodo={handleDeleteTodo}
              />
            ))}
          </div>
        </div>

        {/* 할 일 상세 정보 모달 구역 */}
        {activeTodo && (
          <TodoModal
            todo={activeTodo}
            onClose={() => setActiveTodo(null)}
            onSave={async (formData) => {
              // 파라미터 formData로 바인딩
              await handleUpdateTodo(formData);
              setActiveTodo(null);
            }}
          />
        )}
      </div>
    </DragDropContext>
  );
}

export default TodoBoard;
