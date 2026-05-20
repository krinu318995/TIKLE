// src/components/TodoBoard/TodoColumn.jsx
import React from "react";
import { Droppable, Draggable } from "@hello-pangea/dnd";
import styles from "./TodoBoard.module.css";

function TodoColumn({
  colTitle,
  trackId,
  columnTodos,
  onTodoClick,
  onDeleteTodo,
}) {
  return (
    <div className={styles.columnContainer}>
      <h5 className={styles.columnTitle}>{colTitle}</h5>

      <Droppable droppableId={trackId}>
        {(provided, snapshot) => (
          <div
            className={styles.cardListZone}
            ref={provided.innerRef}
            {...provided.droppableProps}
            style={{
              // 드래그 존의 실시간 피드백 배경색은 dnd 라이브러리 상태값(snapshot) 연산이 필요하므로 인라인 유지
              backgroundColor: snapshot.isDraggingOver ? "#edf2f7" : "#fff",
              transition: "background-color 0.2s ease",
            }}
          >
            {columnTodos.map((todo, index) => {
              const isDone = todo.is_completed === 1;
              const showDeleteBtn = !isDone || todo.track_id === "epic";

              return (
                <Draggable
                  key={todo.id}
                  draggableId={String(todo.id)}
                  index={index}
                  isDragDisabled={isDone} // 완료된 카드는 드래그 락(Lock)
                >
                  {(provided, draggableSnapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                      // 완료 여부에 따라 기존 카드 클래스에 완료용 특수 클래스를 결합
                      className={`${styles.todoCard} ${isDone ? styles.todoCardCompleted : ""}`}
                      onClick={() => onTodoClick(todo)}
                      style={{
                        ...provided.draggableProps.style,
                        // 마우스 커서 스위칭 및 dnd 라이브러리 고유 그림자 연산만 인라인 수령 유지
                        cursor: isDone ? "default" : "grab",
                        boxShadow: draggableSnapshot.isDragging
                          ? "0 8px 16px rgba(0,0,0,0.1)"
                          : "none",
                        opacity:
                          isDone && !draggableSnapshot.isDragging ? 0.9 : 1,
                      }}
                    >
                      {/* 왼쪽 본문 영역 상자 (타이틀 + 이미지 세로 2층 정렬 보관함) */}
                      <div className={styles.cardMainBox}>
                        {/* 1층 구역: 상태 서클 및 타이틀 텍스트 */}
                        <div
                          className={`${styles.todoTitleText} ${isDone ? styles.todoTitleTextCompleted : ""}`}
                        >
                          <span
                            className={`${styles.statusCircle} ${isDone ? styles.statusCircleCompleted : ""}`}
                          >
                            {/* 완료 상태일 때만 내부 체크 자국 스팬 */}
                            {isDone && (
                              <span className={styles.statusCheckMark} />
                            )}
                          </span>

                          <span>{todo.title}</span>
                        </div>

                        {/* 이미지가 타이틀 밑에 위치하도록*/}
                        {todo.image_url && todo.image_url.trim() !== "" && (
                          <div className={styles.columnImageWrapper}>
                            <img
                              src={todo.image_url}
                              alt={`${todo.title} 인증`}
                              className={styles.columnCardImage}
                            />
                          </div>
                        )}
                      </div>

                      {/*조건부 삭제 X 버튼 */}
                      {showDeleteBtn && (
                        <button
                          type="button"
                          className={styles.deleteButton}
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteTodo(todo.id);
                          }}
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  )}
                </Draggable>
              );
            })}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
}

export default TodoColumn;
