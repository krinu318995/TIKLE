import React from "react";
import styles from "./TodoBoard.module.css";

function TodoForm({
  handleAddTodo,
  newTodoText,
  setNewTodoText,
  selectedParentColumn,
  setSelectedParentColumn,
  dayTracks,
}) {
  return (
    <div className={styles.formSection}>
      <form onSubmit={handleAddTodo} className={styles.authFormGrid}>
        <input
          type="text"
          placeholder="새로운 실천 과제를 입력해 주세요..."
          value={newTodoText}
          onChange={(e) => setNewTodoText(e.target.value)}
          className={styles.textInput}
        />

        <select
          value={selectedParentColumn}
          onChange={(e) => setSelectedParentColumn(e.target.value)}
          className={styles.selectInput}
        >
          {dayTracks.map((track) => (
            <option key={track.id} value={track.id}>
              📅 {track.track_name}
            </option>
          ))}
          <option value="epic">🚀주간 목표</option>
        </select>

        <button type="submit" className={styles.submitButton}>
          추가
        </button>
      </form>
    </div>
  );
}

export default TodoForm;
