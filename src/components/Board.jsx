import { memo } from "react";
import { PIECE_SYMBOLS } from "../engine/chessEngine";

const FILES = "abcdefgh";

/**
 * Board component — renders the 8×8 chess board.
 *
 * Props:
 *   board           - 8×8 array of piece strings ("K", "p", "", etc.)
 *   flipped         - boolean, render from Black's perspective
 *   highlightSquares- array of square names to show as green dots (legal moves)
 *   selectedSquare  - currently selected square name (shows yellow)
 *   lastMove        - UCI string of last move (shows yellow-green)
 *   onSquareClick   - callback(squareName: string)
 *   wrongSquares    - [fromSquare, toSquare] to flash red after wrong move
 *   hintSquares     - [fromSquare, toSquare] to flash blue as hint
 */
const Board = memo(function Board({
  board,
  flipped = false,
  highlightSquares = [],
  selectedSquare = null,
  lastMove = null,
  onSquareClick = null,
  wrongSquares = [],
  hintSquares = [],
}) {
  const rows = flipped ? [0,1,2,3,4,5,6,7] : [7,6,5,4,3,2,1,0];
  const cols = flipped ? [7,6,5,4,3,2,1,0] : [0,1,2,3,4,5,6,7];

  const lastFrom = lastMove ? lastMove.slice(0, 2) : null;
  const lastTo   = lastMove ? lastMove.slice(2, 4) : null;

  function getSquareBg(squareName, isLight) {
    const base      = isLight ? "#f0d9b5" : "#b58863";
    const selected  = isLight ? "#f7ec5a" : "#dac325";
    const hint_     = isLight ? "#aad576" : "#7db33e";
    const lastMove_ = isLight ? "#cdd26a" : "#a9a238";
    const wrong_    = isLight ? "#e06060" : "#b83030";
    const hintSq_   = isLight ? "#80b0e0" : "#3070b0";

    if (wrongSquares.includes(squareName)) return wrong_;
    if (hintSquares.includes(squareName))  return hintSq_;
    if (squareName === selectedSquare)      return selected;
    if (highlightSquares.includes(squareName)) return hint_;
    if (squareName === lastFrom || squareName === lastTo) return lastMove_;
    return base;
  }

  return (
    <div style={{
      display: "inline-block",
      border: "3px solid #2a1f14",
      borderRadius: 4,
      overflow: "hidden",
      boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
    }}>
      {rows.map((ri) => (
        <div key={ri} style={{ display: "flex" }}>
          {cols.map((ci) => {
            const squareName = FILES[ci] + (8 - ri);
            const isLight    = (ri + ci) % 2 === 0;
            const piece      = board[ri][ci];
            const bg         = getSquareBg(squareName, isLight);
            const isWhitePiece = piece === piece.toUpperCase();

            return (
              <div
                key={ci}
                onClick={() => onSquareClick && onSquareClick(squareName)}
                style={{
                  width: 56,
                  height: 56,
                  background: bg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: onSquareClick ? "pointer" : "default",
                  position: "relative",
                  transition: "background 0.12s",
                  // Responsive: shrink on small screens via CSS variable
                  fontSize: "var(--square-size, 56px)",
                }}
              >
                {/* Rank label (left edge) */}
                {ci === 0 && (
                  <span style={{
                    position: "absolute", top: 2, left: 3,
                    fontSize: 9, fontFamily: "'IBM Plex Mono', monospace",
                    color: isLight ? "#b58863" : "#f0d9b5", fontWeight: 700,
                    lineHeight: 1,
                  }}>
                    {8 - ri}
                  </span>
                )}
                {/* File label (bottom edge) */}
                {ri === 7 && (
                  <span style={{
                    position: "absolute", bottom: 1, right: 3,
                    fontSize: 9, fontFamily: "'IBM Plex Mono', monospace",
                    color: isLight ? "#b58863" : "#f0d9b5", fontWeight: 700,
                    lineHeight: 1,
                  }}>
                    {FILES[ci]}
                  </span>
                )}
                {/* Piece */}
                {piece && (
                  <span style={{
                    fontSize: 34,
                    lineHeight: 1,
                    userSelect: "none",
                    color: isWhitePiece ? "#fff" : "#1a1a1a",
                    filter: `drop-shadow(1px 1px 1px rgba(0,0,0,${isWhitePiece ? 0.35 : 0.45}))`,
                    textShadow: isWhitePiece ? "0 0 2px rgba(0,0,0,0.6)" : "none",
                  }}>
                    {PIECE_SYMBOLS[piece]}
                  </span>
                )}
                {/* Legal move dot (when no piece on square) */}
                {!piece && highlightSquares.includes(squareName) && (
                  <div style={{
                    width: 16, height: 16, borderRadius: "50%",
                    background: "rgba(0,0,0,0.25)", pointerEvents: "none",
                  }} />
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
});

export default Board;

