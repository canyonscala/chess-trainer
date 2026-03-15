import { memo } from "react";

/**
 * MoveList — renders a numbered move notation list.
 *
 * Props:
 *   moves   - array of algebraic move strings (e.g. ["e4", "e5", "Nf3"])
 *   current - index of the "current" move (highlighted differently)
 */
const MoveList = memo(function MoveList({ moves = [], current = 0 }) {
  if (moves.length === 0) {
    return (
      <div style={{ color: "#5a5244", fontSize: 11, fontStyle: "italic" }}>
        No moves yet
      </div>
    );
  }

  return (
    <div style={{
      display: "flex",
      flexWrap: "wrap",
      gap: "2px 2px",
      fontFamily: "'IBM Plex Mono', monospace",
      fontSize: 12,
      lineHeight: 1.6,
    }}>
      {moves.map((move, i) => {
        const moveNumber = Math.floor(i / 2) + 1;
        const isWhiteMove = i % 2 === 0;
        const isPast    = i < current;
        const isCurrent = i === current - 1;

        return (
          <span key={i}>
            {isWhiteMove && (
              <span style={{ color: "#6a6054", marginRight: 2, userSelect: "none" }}>
                {moveNumber}.
              </span>
            )}
            <span style={{
              color: isCurrent ? "#e8b931" : isPast ? "#d4c9b0" : "#4a4238",
              fontWeight: isCurrent ? 700 : 400,
              background: isCurrent ? "rgba(232,185,49,0.12)" : "transparent",
              padding: "1px 3px",
              borderRadius: 3,
              transition: "color 0.2s, background 0.2s",
            }}>
              {move}
            </span>
          </span>
        );
      })}
    </div>
  );
});

export default MoveList;
