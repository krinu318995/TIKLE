import React from "react";

function CardFeed({
  cards,
  handleCreateCard,
  cardContent,
  setCardContent,
  cardEmoji,
  setCardEmoji,
  cardBg,
  setCardBg,
}) {
  return (
    <div
      style={{
        background: "#ffffff",
        padding: "20px",
        borderRadius: "14px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
        border: "1px solid #f1f3f5",
        height: "fit-content",
      }}
    >
      <h4
        style={{
          marginTop: 0,
          marginBottom: "16px",
          fontSize: "15px",
          color: "#2b2d42",
          fontWeight: "700",
        }}
      >
        🔥
      </h4>

      {/* 카드 작성 구역 */}
      <form
        onSubmit={handleCreateCard}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          marginBottom: "20px",
        }}
      >
        <textarea
          placeholder="상태"
          value={cardContent}
          onChange={(e) => setCardContent(e.target.value)}
          style={{
            width: "95%",
            height: "65px",
            padding: "12px",
            borderRadius: "10px",
            border: "1px solid #dee2e6",
            fontSize: "13px",
            outline: "none",
            resize: "none",
            fontFamily: "inherit",
          }}
        />
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <select
              value={cardEmoji}
              onChange={(e) => setCardEmoji(e.target.value)}
              style={{
                padding: "6px",
                borderRadius: "6px",
                border: "1px solid #dee2e6",
                fontSize: "13px",
                background: "#fff",
                cursor: "pointer",
              }}
            >
              <option value="🔥">🔥</option>
              <option value="☕">☕</option>
              <option value="🎉">🎉</option>
              <option value="😭">😭</option>
            </select>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "4px",
                fontSize: "12px",
                color: "#6c757d",
              }}
            >
              <input
                type="color"
                value={cardBg}
                onChange={(e) => setCardBg(e.target.value)}
                style={{
                  border: "none",
                  width: "24px",
                  height: "24px",
                  borderRadius: "50%",
                  cursor: "pointer",
                  background: "none",
                  padding: 0,
                }}
              />
              <span>배경</span>
            </div>
          </div>
          <button
            type="submit"
            style={{
              background: "#2b2d42",
              color: "white",
              border: "none",
              padding: "8px 16px",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: "600",
              boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
            }}
          >
            발행
          </button>
        </div>
      </form>

      {/* 피드 카드 리스트 */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          maxHeight: "480px",
          overflowY: "auto",
          paddingRight: "4px",
        }}
      >
        {cards.length === 0 ? (
          <p
            style={{
              fontSize: "13px",
              color: "#adb5bd",
              textAlign: "center",
              margin: "20px 0",
            }}
          >
            아직 올라온 피드가 없습니다.
          </p>
        ) : (
          cards.map((card) => {
            // 강렬한 색상을 부드러운 파스텔톤으로 표출하기 위한 알파값(투명도 15%) 적용 기법
            const softBg = card.bg_color ? card.bg_color + "26" : "#f1f3f5";
            const borderCol = card.bg_color || "#dee2e6";

            return (
              <div
                key={card.id}
                style={{
                  background: softBg,
                  borderLeft: `5px solid ${borderCol}`,
                  padding: "14px",
                  borderRadius: "8px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "11px",
                    fontWeight: "700",
                    color: "#495057",
                    marginBottom: "6px",
                  }}
                >
                  <span>@{card.nickname || "팀원"}</span>
                  <span>{card.emoji}</span>
                </div>
                <p
                  style={{
                    margin: 0,
                    fontSize: "13px",
                    color: "#212529",
                    fontWeight: "600",
                    lineHeight: "1.4",
                    wordBreak: "break-all",
                  }}
                >
                  {card.content}
                </p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default CardFeed;
