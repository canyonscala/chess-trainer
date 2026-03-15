import { useState, useCallback, useEffect, useRef } from "react";
import Board from "./Board";
import MoveList from "./MoveList";
import ProgressBar from "./ProgressBar";
import { OPENINGS, groupOpenings } from "../data/openings";
import {
  INIT_BOARD,
  cloneBoard,
  applyMove,
  buildBoardAt,
  uciToAlgebraic,
} from "../engine/chessEngine";
import {
  recordResult,
  getSortedByPriority,
  countDueToday,
  getAllStats,
  resetAllProgress,
} from "../engine/spacedRepetition";

// ─── Shared styles ───────────────────────────────────────────
const S = {
  btn: {
    background: "transparent",
    border: "1px solid #3d352a",
    color: "#8a7e6b",
    padding: "8px 16px",
    borderRadius: 4,
    cursor: "pointer",
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: 12,
    transition: "border-color 0.15s, color 0.15s",
  },
  primaryBtn: {
    width: "100%",
    padding: "12px",
    background: "linear-gradient(135deg, #e8b931, #c9a028)",
    color: "#1a1610",
    border: "none",
    borderRadius: 6,
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "1.15rem",
    fontWeight: 700,
    cursor: "pointer",
  },
  card: {
    background: "#252017",
    border: "1px solid #3d352a",
    borderRadius: 5,
    padding: 10,
    marginBottom: 10,
  },
  label: {
    fontSize: 10,
    color: "#8a7e6b",
    marginBottom: 4,
    fontFamily: "'IBM Plex Mono', monospace",
    letterSpacing: "0.08em",
  },
};

// ─── Main component ───────────────────────────────────────────
export default function Trainer() {
  // ── Global UI state
  const [mode, setMode] = useState("menu"); // "menu" | "study" | "quiz" | "progress"
  const [sideFilter, setSideFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // ── Current opening
  const [openingIndex, setOpeningIndex] = useState(0);

  // ── Board / move state
  const [board, setBoard] = useState(cloneBoard(INIT_BOARD));
  const [moveIndex, setMoveIndex] = useState(0);
  const [algebraicMoves, setAlgebraicMoves] = useState([]);
  const [flipped, setFlipped] = useState(false);

  // ── Study mode
  const [selectedSquare, setSelectedSquare] = useState(null);

  // ── Quiz mode
  const [quizMoveIndex, setQuizMoveIndex] = useState(0);
  const [quizDone, setQuizDone] = useState(false);
  const [quizHadWrong, setQuizHadWrong] = useState(false);
  const [feedback, setFeedback] = useState(null); // "correct"|"wrong"|"perfect"|null
  const [wrongSquares, setWrongSquares] = useState([]);
  const [hintSquares, setHintSquares] = useState([]);
  const [sessionScore, setSessionScore] = useState({ correct: 0, wrong: 0 });
  const [streak, setStreak] = useState(0);

  const feedbackTimer = useRef(null);

  const opening = OPENINGS[openingIndex];
  const dueCount = countDueToday(
    sideFilter === "all" ? OPENINGS : OPENINGS.filter((o) => o.side === sideFilter)
  );

  // ── Filtered + grouped openings for menu
  const filteredOpenings = OPENINGS.filter((o) => {
    const matchesSide = sideFilter === "all" || o.side === sideFilter;
    const matchesSearch =
      !searchQuery || o.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSide && matchesSearch;
  });
  const groups = groupOpenings(filteredOpenings);

  // ─── Reset to a specific (or current) opening ────────────────
  const reset = useCallback((idx) => {
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    const newIndex = idx !== undefined ? idx : openingIndex;
    setOpeningIndex(newIndex);
    setBoard(cloneBoard(INIT_BOARD));
    setMoveIndex(0);
    setAlgebraicMoves([]);
    setSelectedSquare(null);
    setQuizMoveIndex(0);
    setQuizDone(false);
    setQuizHadWrong(false);
    setFeedback(null);
    setWrongSquares([]);
    setHintSquares([]);
    // Auto-flip for Black openings
    setFlipped(OPENINGS[newIndex]?.side === "black");
  }, [openingIndex]);

  // ─── Study mode: step forward ────────────────────────────────
  const stepForward = useCallback(() => {
    if (moveIndex >= opening.moves.length) return;
    const uci = opening.moves[moveIndex];
    const newBoard = applyMove(board, uci);
    const notation = uciToAlgebraic(uci, board);
    setBoard(newBoard);
    setAlgebraicMoves((prev) => [...prev, notation]);
    setMoveIndex((prev) => prev + 1);
    setSelectedSquare(null);
  }, [board, moveIndex, opening]);

  // ─── Study mode: step backward ───────────────────────────────
  const stepBack = useCallback(() => {
    if (moveIndex === 0) return;
    const newBoard = buildBoardAt(opening.moves, moveIndex - 1);
    setBoard(newBoard);
    setAlgebraicMoves((prev) => prev.slice(0, -1));
    setMoveIndex((prev) => prev - 1);
    setSelectedSquare(null);
  }, [moveIndex, opening]);

  // ─── Keyboard navigation in study mode ───────────────────────
  useEffect(() => {
    if (mode !== "study") return;
    const handler = (e) => {
      if (e.key === "ArrowRight") stepForward();
      if (e.key === "ArrowLeft") stepBack();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [mode, stepForward, stepBack]);

  // ─── Quiz: handle square click ───────────────────────────────
  const handleQuizClick = useCallback((square) => {
    if (quizDone) return;
    const expectedUci = opening.moves[quizMoveIndex];
    if (!expectedUci) return;

    if (!selectedSquare) {
      setSelectedSquare(square);
      return;
    }

    const attemptedUci = selectedSquare + square;
    setSelectedSquare(null);

    if (attemptedUci === expectedUci) {
      // ✓ Correct move
      const notation = uciToAlgebraic(attemptedUci, board);
      const newBoard = applyMove(board, expectedUci);
      setBoard(newBoard);
      setAlgebraicMoves((prev) => [...prev, notation]);

      const nextQuizMoveIndex = quizMoveIndex + 1;
      setQuizMoveIndex(nextQuizMoveIndex);

      if (nextQuizMoveIndex >= opening.moves.length) {
        // Opening complete!
        const wasClean = !quizHadWrong;
        setFeedback("perfect");
        setSessionScore((s) => ({ ...s, correct: s.correct + 1 }));
        setStreak((s) => s + 1);
        setQuizDone(true);
        recordResult(opening, wasClean);
      } else {
        setFeedback("correct");
        if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
        feedbackTimer.current = setTimeout(() => setFeedback(null), 800);
      }
    } else {
      // ✗ Wrong move — show hint briefly
      const [fromRow, fromCol] = [
        8 - parseInt(expectedUci[1]),
        expectedUci.charCodeAt(0) - 97,
      ];
      const hintFrom = expectedUci.slice(0, 2);
      const hintTo   = expectedUci.slice(2, 4);
      const wrongFrom = selectedSquare;
      const wrongTo   = square;

      setFeedback("wrong");
      setWrongSquares([wrongFrom, wrongTo]);
      setSessionScore((s) => ({ ...s, wrong: s.wrong + 1 }));
      setStreak(0);
      setQuizHadWrong(true);
      recordResult(opening, false);

      if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
      feedbackTimer.current = setTimeout(() => {
        setWrongSquares([]);
        setHintSquares([hintFrom, hintTo]);
        setTimeout(() => {
          setHintSquares([]);
          setFeedback(null);
        }, 900);
      }, 700);
    }
  }, [selectedSquare, quizMoveIndex, board, opening, quizDone, quizHadWrong]);

  // ─── Show hint manually in quiz mode ─────────────────────────
  const showHint = useCallback(() => {
    const expectedUci = opening.moves[quizMoveIndex];
    if (!expectedUci) return;

    const hintFrom = expectedUci.slice(0, 2);
    const hintTo   = expectedUci.slice(2, 4);
    const notation = uciToAlgebraic(expectedUci, board);

    setFeedback("wrong");
    setQuizHadWrong(true);
    setSessionScore((s) => ({ ...s, wrong: s.wrong + 1 }));
    setStreak(0);
    setHintSquares([hintFrom, hintTo]);
    recordResult(opening, false);

    const newBoard = applyMove(board, expectedUci);
    setBoard(newBoard);
    setAlgebraicMoves((prev) => [...prev, notation]);

    const nextIdx = quizMoveIndex + 1;
    setQuizMoveIndex(nextIdx);
    if (nextIdx >= opening.moves.length) setQuizDone(true);

    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => {
      setHintSquares([]);
      setFeedback(null);
    }, 1200);
  }, [quizMoveIndex, board, opening]);

  // ─── Start next quiz (sorted by SR priority) ─────────────────
  const nextQuiz = useCallback(() => {
    const pool = OPENINGS.filter(
      (o) => sideFilter === "all" || o.side === sideFilter
    );
    const sorted = getSortedByPriority(pool);
    const nextOpening = sorted[0];
    const idx = OPENINGS.indexOf(nextOpening);
    reset(idx);
    setMode("quiz");
  }, [sideFilter, reset]);

  // ─── Cleanup on unmount ───────────────────────────────────────
  useEffect(() => () => {
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
  }, []);

  // ════════════════════════════════════════════════════════════
  // RENDER
  // ════════════════════════════════════════════════════════════
  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;600;700&family=IBM+Plex+Mono:wght@400;500;700&display=swap"
        rel="stylesheet"
      />
      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        body { margin: 0; }
        :root { --square-size: 56px; }
        @media (max-width: 520px) {
          :root { --square-size: calc((100vw - 40px) / 8); }
        }
      `}</style>

      <div style={{
        minHeight: "100vh",
        background: "linear-gradient(145deg, #1a1610 0%, #2a2318 40%, #1e1a14 100%)",
        color: "#d4c9b0",
        fontFamily: "'IBM Plex Mono', monospace",
        padding: "16px",
      }}>
        <div style={{ maxWidth: 960, margin: "0 auto" }}>

          {/* ── HEADER ── */}
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            borderBottom: "1px solid #3d352a",
            paddingBottom: 10,
            marginBottom: 16,
            flexWrap: "wrap",
            gap: 8,
          }}>
            <h1 style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontSize: "1.8rem",
              fontWeight: 700,
              color: "#e8b931",
              margin: 0,
            }}>
              ♚ Opening Trainer
            </h1>
            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              {mode !== "menu" && (
                <span style={{ fontSize: 10, color: "#5a5244" }}>
                  {OPENINGS.length} lines
                </span>
              )}
              {mode !== "menu" && (
                <button
                  onClick={() => { setMode("menu"); reset(0); }}
                  style={{ ...S.btn, padding: "4px 12px", fontSize: 11 }}
                >
                  ← Menu
                </button>
              )}
              {mode === "menu" && (
                <button
                  onClick={() => setMode("progress")}
                  style={{ ...S.btn, padding: "4px 12px", fontSize: 11 }}
                >
                  📊 Progress
                </button>
              )}
              {mode === "progress" && (
                <button
                  onClick={() => setMode("menu")}
                  style={{ ...S.btn, padding: "4px 12px", fontSize: 11 }}
                >
                  ← Menu
                </button>
              )}
            </div>
          </div>

          {/* ══════════════════════════════════════════════════
              MENU MODE
          ══════════════════════════════════════════════════ */}
          {mode === "menu" && (
            <MenuView
              groups={groups}
              sideFilter={sideFilter}
              setSideFilter={setSideFilter}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              dueCount={dueCount}
              onStudy={(idx) => { reset(idx); setMode("study"); }}
              onQuiz={nextQuiz}
              S={S}
            />
          )}

          {/* ══════════════════════════════════════════════════
              STUDY MODE
          ══════════════════════════════════════════════════ */}
          {mode === "study" && (
            <StudyView
              opening={opening}
              board={board}
              flipped={flipped}
              setFlipped={setFlipped}
              moveIndex={moveIndex}
              algebraicMoves={algebraicMoves}
              onForward={stepForward}
              onBack={stepBack}
              onReset={() => reset()}
              onQuiz={() => { reset(); setMode("quiz"); }}
              onStudy={(idx) => { reset(idx); setMode("study"); }}
              S={S}
            />
          )}

          {/* ══════════════════════════════════════════════════
              QUIZ MODE
          ══════════════════════════════════════════════════ */}
          {mode === "quiz" && (
            <QuizView
              opening={opening}
              board={board}
              flipped={flipped}
              setFlipped={setFlipped}
              quizMoveIndex={quizMoveIndex}
              algebraicMoves={algebraicMoves}
              selectedSquare={selectedSquare}
              wrongSquares={wrongSquares}
              hintSquares={hintSquares}
              feedback={feedback}
              quizDone={quizDone}
              sessionScore={sessionScore}
              streak={streak}
              onSquareClick={handleQuizClick}
              onShowHint={showHint}
              onNextQuiz={nextQuiz}
              S={S}
            />
          )}

          {/* ══════════════════════════════════════════════════
              PROGRESS MODE
          ══════════════════════════════════════════════════ */}
          {mode === "progress" && (
            <ProgressView
              openings={OPENINGS}
              sideFilter={sideFilter}
              onResetProgress={resetAllProgress}
              S={S}
            />
          )}

        </div>
      </div>
    </>
  );
}

// ════════════════════════════════════════════════════════════
// SUB-VIEWS
// ════════════════════════════════════════════════════════════

function MenuView({ groups, sideFilter, setSideFilter, searchQuery, setSearchQuery, dueCount, onStudy, onQuiz, S }) {
  return (
    <div>
      {/* Filters row */}
      <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap", alignItems: "center" }}>
        {["all", "white", "black"].map((f) => (
          <button key={f} onClick={() => setSideFilter(f)} style={{
            background: sideFilter === f ? "#e8b931" : "transparent",
            color: sideFilter === f ? "#1a1610" : "#8a7e6b",
            border: `1px solid ${sideFilter === f ? "#e8b931" : "#3d352a"}`,
            padding: "5px 14px",
            borderRadius: 4,
            cursor: "pointer",
            fontFamily: "inherit",
            fontSize: 11,
            fontWeight: sideFilter === f ? 700 : 400,
          }}>
            {f === "all" ? "All" : f === "white" ? "♔ White" : "♚ Black"}
          </button>
        ))}
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search openings..."
          style={{
            flex: 1, minWidth: 120,
            background: "#252017", border: "1px solid #3d352a",
            color: "#d4c9b0", padding: "5px 10px",
            borderRadius: 4, fontFamily: "inherit", fontSize: 11, outline: "none",
          }}
        />
      </div>

      {/* Opening groups */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 20 }}>
        {Object.entries(groups).map(([parent, variants]) => (
          <div key={parent}>
            <div style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontSize: "1.1rem", fontWeight: 600,
              color: "#c9b97a", marginBottom: 6,
              borderBottom: "1px solid #2a2318", paddingBottom: 4,
            }}>
              {parent}
              <span style={{ fontSize: 10, color: "#5a5244", marginLeft: 8, fontFamily: "'IBM Plex Mono', monospace" }}>
                {variants.length} line{variants.length > 1 ? "s" : ""}
              </span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 8 }}>
              {variants.map((v) => {
                const idx = OPENINGS.indexOf(v);
                return (
                  <div
                    key={v.name + v.eco}
                    style={{ background: "#252017", border: "1px solid #3d352a", borderRadius: 5, padding: "10px 12px", cursor: "pointer", transition: "border-color 0.2s" }}
                    onMouseEnter={(e) => e.currentTarget.style.borderColor = "#e8b931"}
                    onMouseLeave={(e) => e.currentTarget.style.borderColor = "#3d352a"}
                    onClick={() => onStudy(idx)}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                      <span style={{ fontSize: 12, fontWeight: 500, color: "#e8d9a0" }}>{v.name.split(" — ")[1] || v.name}</span>
                      <span style={{ fontSize: 9, color: "#5a5244", border: "1px solid #3d352a", padding: "1px 5px", borderRadius: 3 }}>{v.eco}</span>
                    </div>
                    <div style={{ fontSize: 10, color: "#8a7e6b", lineHeight: 1.4 }}>{v.keyIdea}</div>
                    <div style={{ fontSize: 9, color: v.side === "white" ? "#c9b97a" : "#8a9eb0", marginTop: 4 }}>
                      {v.side === "white" ? "♔" : "♚"} {v.side} · {v.moves.length} moves
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Quiz button */}
      {dueCount > 0 && (
        <div style={{ fontSize: 11, color: "#e8b931", marginBottom: 8, textAlign: "center" }}>
          🔔 {dueCount} opening{dueCount > 1 ? "s" : ""} due for review
        </div>
      )}
      <button onClick={onQuiz} style={S.primaryBtn}>
        ⚡ Quiz Mode — Smart Review
      </button>
    </div>
  );
}

function StudyView({ opening, board, flipped, setFlipped, moveIndex, algebraicMoves, onForward, onBack, onReset, onQuiz, onStudy, S }) {
  const siblings = OPENINGS.filter(
    (o) => o.name.startsWith(opening.name.split(" — ")[0]) && o !== opening
  );

  return (
    <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
      {/* Board column */}
      <div>
        <Board
          board={board}
          flipped={flipped}
          lastMove={moveIndex > 0 ? opening.moves[moveIndex - 1] : null}
        />
        <div style={{ display: "flex", gap: 6, marginTop: 10, justifyContent: "center", alignItems: "center" }}>
          <button onClick={onReset} style={S.btn} title="Reset">⟲</button>
          <button onClick={onBack} disabled={moveIndex === 0} style={{ ...S.btn, opacity: moveIndex === 0 ? 0.4 : 1 }} title="Back (←)">←</button>
          <button
            onClick={onForward}
            disabled={moveIndex >= opening.moves.length}
            style={{
              ...S.btn,
              background: moveIndex >= opening.moves.length ? "transparent" : "#e8b931",
              color: moveIndex >= opening.moves.length ? "#8a7e6b" : "#1a1610",
              fontWeight: 700,
              opacity: moveIndex >= opening.moves.length ? 0.4 : 1,
            }}
            title="Forward (→)"
          >
            →
          </button>
          <button
            onClick={() => setFlipped((f) => !f)}
            style={{ ...S.btn, padding: "8px 10px" }}
            title="Flip board"
          >
            ⇅
          </button>
        </div>
        <div style={{ textAlign: "center", marginTop: 6, fontSize: 10, color: "#5a5244" }}>
          ← → arrow keys to navigate
        </div>
      </div>

      {/* Info column */}
      <div style={{ flex: 1, minWidth: 220 }}>
        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.3rem", fontWeight: 700, color: "#e8b931", marginBottom: 2 }}>
          {opening.name}
        </div>
        <div style={{ fontSize: 10, color: "#5a5244", marginBottom: 10 }}>
          {opening.eco} · {opening.side} · {opening.moves.length} moves
        </div>

        {/* Moves */}
        <div style={S.card}>
          <div style={S.label}>MOVES</div>
          <MoveList moves={algebraicMoves} current={moveIndex} />
          {moveIndex >= opening.moves.length && (
            <div style={{ marginTop: 6, padding: "5px 8px", background: "rgba(232,185,49,0.1)", borderRadius: 4, fontSize: 11, color: "#e8b931" }}>
              ✓ Complete
            </div>
          )}
        </div>

        {/* Key idea */}
        <div style={S.card}>
          <div style={S.label}>KEY IDEA</div>
          <div style={{ fontSize: 12, color: "#d4c9b0", lineHeight: 1.5 }}>{opening.keyIdea}</div>
        </div>

        {/* Notation */}
        <div style={S.card}>
          <div style={S.label}>NOTATION</div>
          <div style={{ fontSize: 11, color: "#8a7e6b", lineHeight: 1.5 }}>{opening.description}</div>
        </div>

        {/* Quiz this line */}
        <button onClick={onQuiz} style={{ ...S.primaryBtn, marginBottom: 10 }}>
          ⚡ Quiz This Line
        </button>

        {/* Sibling lines */}
        {siblings.length > 0 && (
          <div>
            <div style={{ ...S.label, marginBottom: 6 }}>OTHER LINES</div>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
              {siblings.map((s) => {
                const si = OPENINGS.indexOf(s);
                return (
                  <button
                    key={si}
                    onClick={() => onStudy(si)}
                    style={{ ...S.btn, padding: "3px 8px", fontSize: 10 }}
                  >
                    {s.name.split(" — ")[1] || s.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function QuizView({ opening, board, flipped, setFlipped, quizMoveIndex, algebraicMoves, selectedSquare, wrongSquares, hintSquares, feedback, quizDone, sessionScore, streak, onSquareClick, onShowHint, onNextQuiz, S }) {
  return (
    <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
      {/* Board column */}
      <div>
        <Board
          board={board}
          flipped={flipped}
          onSquareClick={onSquareClick}
          selectedSquare={selectedSquare}
          lastMove={quizMoveIndex > 0 ? opening.moves[quizMoveIndex - 1] : null}
          wrongSquares={wrongSquares}
          hintSquares={hintSquares}
        />
        <div style={{ marginTop: 6 }}>
          <ProgressBar
            value={quizMoveIndex / opening.moves.length}
            hasError={feedback === "wrong"}
          />
        </div>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 6 }}>
          <button
            onClick={() => setFlipped((f) => !f)}
            style={{ ...S.btn, padding: "5px 10px", fontSize: 11 }}
            title="Flip board"
          >
            ⇅ Flip
          </button>
        </div>
      </div>

      {/* Info column */}
      <div style={{ flex: 1, minWidth: 220 }}>
        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.3rem", fontWeight: 700, color: "#e8b931", marginBottom: 2 }}>
          Play the {opening.name}
        </div>
        <div style={{ fontSize: 10, color: "#5a5244", marginBottom: 12 }}>
          Click pieces to make moves · {opening.side} · {opening.moves.length} moves
        </div>

        {/* Move list */}
        <div style={{ ...S.card, minHeight: 40 }}>
          <MoveList moves={algebraicMoves} current={quizMoveIndex} />
          <div style={{ fontSize: 11, color: "#5a5244", marginTop: 4 }}>
            Move {Math.min(quizMoveIndex + 1, opening.moves.length)} of {opening.moves.length}
          </div>
        </div>

        {/* Feedback banners */}
        {feedback === "correct" && (
          <div style={{ padding: "6px 10px", background: "rgba(125,179,62,0.15)", border: "1px solid rgba(125,179,62,0.3)", borderRadius: 5, color: "#7db33e", fontSize: 12, marginBottom: 10 }}>
            ✓ Correct
          </div>
        )}
        {feedback === "wrong" && (
          <div style={{ padding: "6px 10px", background: "rgba(204,68,68,0.15)", border: "1px solid rgba(204,68,68,0.3)", borderRadius: 5, color: "#c44", fontSize: 12, marginBottom: 10 }}>
            ✗ Incorrect — watch the highlighted squares
          </div>
        )}
        {feedback === "perfect" && (
          <div style={{ padding: 10, background: "rgba(232,185,49,0.12)", border: "1px solid rgba(232,185,49,0.3)", borderRadius: 5, marginBottom: 10, textAlign: "center" }}>
            <div style={{ fontSize: 22, marginBottom: 2 }}>🏆</div>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.1rem", color: "#e8b931", fontWeight: 700 }}>
              Perfect!
            </div>
            <div style={{ fontSize: 10, color: "#8a7e6b", marginTop: 2 }}>
              {opening.name} · Streak: {streak}
            </div>
          </div>
        )}

        {/* Session score */}
        <div style={{ display: "flex", gap: 12, marginBottom: 12, fontSize: 11, color: "#5a5244" }}>
          <span>✓ {sessionScore.correct}</span>
          <span>✗ {sessionScore.wrong}</span>
          <span>🔥 {streak}</span>
        </div>

        {/* Show hint / Next buttons */}
        {!quizDone && (
          <button onClick={onShowHint} style={{ ...S.btn, fontSize: 10, padding: "4px 10px", marginBottom: 8 }}>
            Show move
          </button>
        )}
        {quizDone && (
          <button onClick={onNextQuiz} style={S.primaryBtn}>
            Next Opening →
          </button>
        )}
      </div>
    </div>
  );
}

function ProgressView({ openings, sideFilter, onResetProgress, S }) {
  const stats = getAllStats(openings);
  const [confirmReset, setConfirmReset] = useState(false);

  const filtered = sideFilter === "all"
    ? stats
    : stats.filter((s) => s.opening.side === sideFilter);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.3rem", fontWeight: 700, color: "#e8b931" }}>
          Progress Dashboard
        </div>
        {!confirmReset ? (
          <button onClick={() => setConfirmReset(true)} style={{ ...S.btn, fontSize: 10, color: "#c44" }}>
            Reset all data
          </button>
        ) : (
          <div style={{ display: "flex", gap: 6 }}>
            <button onClick={() => { onResetProgress(); setConfirmReset(false); window.location.reload(); }} style={{ ...S.btn, fontSize: 10, color: "#c44", borderColor: "#c44" }}>
              Confirm reset
            </button>
            <button onClick={() => setConfirmReset(false)} style={{ ...S.btn, fontSize: 10 }}>
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Summary stats */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        {[
          { label: "Due today", value: filtered.filter((s) => s.isDue).length, color: "#e8b931" },
          { label: "Reviewed", value: filtered.filter((s) => s.card?.reviewCount > 0).length, color: "#7db33e" },
          { label: "New", value: filtered.filter((s) => !s.card || s.card.reviewCount === 0).length, color: "#8a9eb0" },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ background: "#252017", border: "1px solid #3d352a", borderRadius: 5, padding: "8px 16px", textAlign: "center", minWidth: 90 }}>
            <div style={{ fontSize: "1.3rem", fontWeight: 700, color, fontFamily: "'Cormorant Garamond', serif" }}>{value}</div>
            <div style={{ fontSize: 10, color: "#5a5244", marginTop: 2 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Per-opening table */}
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {filtered.map(({ opening, card, isDue, daysUntilReview, retention }) => (
          <div key={opening.eco + opening.name} style={{
            background: "#252017",
            border: `1px solid ${isDue ? "#5a4a20" : "#3d352a"}`,
            borderRadius: 5, padding: "8px 12px",
            display: "flex", justifyContent: "space-between",
            alignItems: "center", flexWrap: "wrap", gap: 8,
          }}>
            <div>
              <div style={{ fontSize: 12, color: "#e8d9a0" }}>{opening.name}</div>
              <div style={{ fontSize: 10, color: "#5a5244", marginTop: 2 }}>
                {opening.eco} · {opening.side} ·{" "}
                {card?.reviewCount ? `${card.reviewCount} reviews` : "never reviewed"}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              {retention !== null && (
                <span style={{
                  fontSize: 11,
                  color: retention >= 80 ? "#7db33e" : retention >= 50 ? "#e8b931" : "#c44",
                }}>
                  {retention}% correct
                </span>
              )}
              <span style={{
                fontSize: 10,
                padding: "2px 8px",
                borderRadius: 3,
                background: isDue ? "rgba(232,185,49,0.15)" : "rgba(90,82,68,0.3)",
                color: isDue ? "#e8b931" : "#5a5244",
                border: `1px solid ${isDue ? "rgba(232,185,49,0.3)" : "#3d352a"}`,
              }}>
                {isDue ? "Due now" : `in ${daysUntilReview}d`}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
