// ============================================================
// CHESS ENGINE
// Handles board state, move application, algebraic notation.
// Note: This is a lightweight engine for opening training.
// It handles castling but not en-passant or promotion display.
// For full legal-move validation, consider adding chess.js.
// ============================================================

export const INIT_BOARD = [
    ["r","n","b","q","k","b","n","r"],
    ["p","p","p","p","p","p","p","p"],
    ["","","","","","","",""],
    ["","","","","","","",""],
    ["","","","","","","",""],
    ["","","","","","","",""],
    ["P","P","P","P","P","P","P","P"],
    ["R","N","B","Q","K","B","N","R"],
  ];
  
  export const PIECE_SYMBOLS = {
    K:"♔", k:"♚", Q:"♕", q:"♛",
    R:"♖", r:"♜", B:"♗", b:"♝",
    N:"♘", n:"♞", P:"♙", p:"♟",
  };
  
  /** Deep-clone a board array */
  export function cloneBoard(board) {
    return board.map((row) => [...row]);
  }
  
  /** Convert algebraic square (e.g. "e4") → [row, col] indices */
  export function squareToCoords(square) {
    return [8 - parseInt(square[1]), square.charCodeAt(0) - 97];
  }
  
  /** Convert [row, col] → algebraic square */
  export function coordsToSquare(row, col) {
    return "abcdefgh"[col] + (8 - row);
  }
  
  /** Apply a UCI move string (e.g. "e2e4") to a board, returning the new board */
  export function applyMove(board, uciMove) {
    const next = cloneBoard(board);
    const [fromRow, fromCol] = squareToCoords(uciMove.slice(0, 2));
    const [toRow, toCol] = squareToCoords(uciMove.slice(2, 4));
    const piece = next[fromRow][fromCol];
  
    // Handle castling: move rook alongside king
    if (piece.toUpperCase() === "K" && Math.abs(fromCol - toCol) === 2) {
      if (toCol === 6) { next[fromRow][5] = next[fromRow][7]; next[fromRow][7] = ""; }
      if (toCol === 2) { next[fromRow][3] = next[fromRow][0]; next[fromRow][0] = ""; }
    }
  
    next[toRow][toCol] = piece;
    next[fromRow][fromCol] = "";
    return next;
  }
  
  /** Convert a UCI move to short algebraic notation for display */
  export function uciToAlgebraic(uciMove, board) {
    const [fromRow, fromCol] = squareToCoords(uciMove.slice(0, 2));
    const [toRow, toCol] = squareToCoords(uciMove.slice(2, 4));
    const piece = board[fromRow][fromCol];
    const pieceType = piece.toUpperCase();
    const files = "abcdefgh";
    const targetSquare = files[toCol] + (8 - toRow);
    const isCapture = board[toRow][toCol] !== "";
  
    if (pieceType === "K" && Math.abs(fromCol - toCol) === 2) {
      return toCol === 6 ? "O-O" : "O-O-O";
    }
    if (pieceType === "P") {
      return isCapture ? files[fromCol] + "x" + targetSquare : targetSquare;
    }
    return pieceType + (isCapture ? "x" : "") + targetSquare;
  }
  
  /** Replay moves from the start up to (but not including) index `upToIndex` */
  export function buildBoardAt(moves, upToIndex) {
    let board = cloneBoard(INIT_BOARD);
    for (let i = 0; i < upToIndex; i++) {
      board = applyMove(board, moves[i]);
    }
    return board;
  }
  
  /** Build the full algebraic notation list up to moveIndex */
  export function buildAlgebraicList(moves, upToIndex) {
    const result = [];
    let board = cloneBoard(INIT_BOARD);
    for (let i = 0; i < upToIndex; i++) {
      result.push(uciToAlgebraic(moves[i], board));
      board = applyMove(board, moves[i]);
    }
    return result;
  }
  