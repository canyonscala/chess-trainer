// ============================================================
// OPENING DATABASE
// Each opening: name, eco, side, moves (UCI), description, keyIdea
// ============================================================

export const OPENINGS = [
    // ── ITALIAN GAME ──────────────────────────────────────────
    {
      name: "Italian Game — Giuoco Piano",
      eco: "C54",
      side: "white",
      moves: ["e2e4","e7e5","g1f3","b8c6","f1c4","f8c5","c2c3","g8f6","d2d4","e5d4","c3d4","c5b4","b1c3"],
      description: "1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 exd4 6.cxd4 Bb4+ 7.Nc3",
      keyIdea: "Gambit the pawn for rapid development and central control",
    },
    {
      name: "Italian Game — Evans Gambit",
      eco: "C51",
      side: "white",
      moves: ["e2e4","e7e5","g1f3","b8c6","f1c4","f8c5","b2b4","c5b4","c2c3","b4a5","d2d4","e5d4","e1g1"],
      description: "1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Ba5 6.d4 exd4 7.O-O",
      keyIdea: "Sacrifice b-pawn for tempo, open lines, and a crushing attack",
    },
    {
      name: "Italian Game — Two Knights Defense",
      eco: "C55",
      side: "white",
      moves: ["e2e4","e7e5","g1f3","b8c6","f1c4","g8f6","d2d4","e5d4","e4e5","d7d5","c4b5","f6e4","f3d4"],
      description: "1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.d4 exd4 5.e5 d5 6.Bb5 Ne4 7.Nxd4",
      keyIdea: "After Black plays ...Nf6, White pushes for central space with d4-e5",
    },
  
    // ── RUY LOPEZ ─────────────────────────────────────────────
    {
      name: "Ruy Lopez — Morphy Defense",
      eco: "C65",
      side: "white",
      moves: ["e2e4","e7e5","g1f3","b8c6","f1b5","a7a6","b5a4","g8f6","e1g1","f8e7","f1e1","b7b5","a4b3","d7d6","c2c3"],
      description: "1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 d6 8.c3",
      keyIdea: "The main line — prepare d4 advance, maintain long-term pressure on e5",
    },
    {
      name: "Ruy Lopez — Marshall Attack",
      eco: "C89",
      side: "black",
      moves: ["e2e4","e7e5","g1f3","b8c6","f1b5","a7a6","b5a4","g8f6","e1g1","f8e7","f1e1","b7b5","a4b3","e8g8","c2c3","d7d5"],
      description: "1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 O-O 8.c3 d5",
      keyIdea: "Black sacrifices a pawn with ...d5 for aggressive piece play and attack on White's king",
    },
    {
      name: "Ruy Lopez — Berlin Defense",
      eco: "C67",
      side: "black",
      moves: ["e2e4","e7e5","g1f3","b8c6","f1b5","g8f6","e1g1","f6e4","d2d4","f8e7","d1e2","e4d6","b5c6","b7c6","d4e5","d6b7"],
      description: "1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.O-O Nxe4 5.d4 Be7 6.Qe2 Nd6 7.Bxc6 bxc6 8.dxe5 Nb7",
      keyIdea: "The Berlin Wall — trade into an endgame where Black's bishop pair compensates",
    },
  
    // ── QUEEN'S GAMBIT ────────────────────────────────────────
    {
      name: "Queen's Gambit — Declined",
      eco: "D35",
      side: "white",
      moves: ["d2d4","d7d5","c2c4","e7e6","b1c3","g8f6","c4d5","e6d5","c1g5","f8e7","e2e3","e8g8","f1d3"],
      description: "1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.cxd5 exd5 5.Bg5 Be7 6.e3 O-O 7.Bd3",
      keyIdea: "Exchange variation — exploit isolated d5 pawn",
    },
    {
      name: "Queen's Gambit — Accepted",
      eco: "D20",
      side: "white",
      moves: ["d2d4","d7d5","c2c4","d5c4","g1f3","g8f6","e2e3","e7e6","f1c4","c7c5","e1g1","a7a6","d1e2"],
      description: "1.d4 d5 2.c4 dxc4 3.Nf3 Nf6 4.e3 e6 5.Bxc4 c5 6.O-O a6 7.Qe2",
      keyIdea: "Recapture pawn naturally, develop with tempo",
    },
    {
      name: "Queen's Gambit — Slav Defense",
      eco: "D11",
      side: "black",
      moves: ["d2d4","d7d5","c2c4","c7c6","g1f3","g8f6","e2e3","c8f5","c4d5","c6d5","b1c3","e7e6","f1d3","f5d3","d1d3"],
      description: "1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.e3 Bf5 5.cxd5 cxd5 6.Nc3 e6 7.Bd3 Bxd3 8.Qxd3",
      keyIdea: "Develop light bishop before ...e6 — avoid passive QGD bishop",
    },
  
    // ── LONDON SYSTEM ─────────────────────────────────────────
    {
      name: "London System — Main Line",
      eco: "D02",
      side: "white",
      moves: ["d2d4","d7d5","c1f4","g8f6","e2e3","c7c5","c2c3","b8c6","b1d2","e7e6","g1f3","f8d6","f4g3"],
      description: "1.d4 d5 2.Bf4 Nf6 3.e3 c5 4.c3 Nc6 5.Nd2 e6 6.Ngf3 Bd6 7.Bg3",
      keyIdea: "Solid pyramid, retreat bishop to g3, prepare Ne5",
    },
    {
      name: "London System — vs King's Indian",
      eco: "D02",
      side: "white",
      moves: ["d2d4","g8f6","c1f4","g7g6","e2e3","f8g7","g1f3","e8g8","f1e2","d7d6","e1g1","b8d7","h2h3"],
      description: "1.d4 Nf6 2.Bf4 g6 3.e3 Bg7 4.Nf3 O-O 5.Be2 d6 6.O-O Nbd7 7.h3",
      keyIdea: "Against fianchetto — maintain center, prepare c4 expansion",
    },
  
    // ── SICILIAN ──────────────────────────────────────────────
    {
      name: "Sicilian — Najdorf",
      eco: "B90",
      side: "black",
      moves: ["e2e4","c7c5","g1f3","d7d6","d2d4","c5d4","f3d4","g8f6","b1c3","a7a6"],
      description: "1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6",
      keyIdea: "Most popular Sicilian — flexible, prepares ...e5 or ...b5",
    },
    {
      name: "Sicilian — Dragon",
      eco: "B70",
      side: "black",
      moves: ["e2e4","c7c5","g1f3","d7d6","d2d4","c5d4","f3d4","g8f6","b1c3","g7g6","f1e2","f8g7","e1g1","e8g8"],
      description: "1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be2 Bg7 7.O-O O-O",
      keyIdea: "Fianchetto bishop fires down long diagonal, counterattack queenside",
    },
    {
      name: "Sicilian — Scheveningen",
      eco: "B80",
      side: "black",
      moves: ["e2e4","c7c5","g1f3","d7d6","d2d4","c5d4","f3d4","g8f6","b1c3","e7e6","f1e2","f8e7","e1g1","e8g8"],
      description: "1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 e6 6.Be2 Be7 7.O-O O-O",
      keyIdea: "Small center with ...e6 and ...d6 — flexible, many transpositions",
    },
    {
      name: "Sicilian — Alapin",
      eco: "B22",
      side: "white",
      moves: ["e2e4","c7c5","c2c3","d7d5","e4d5","d8d5","d2d4","g8f6","g1f3","c5d4","c3d4"],
      description: "1.e4 c5 2.c3 d5 3.exd5 Qxd5 4.d4 Nf6 5.Nf3 cxd4 6.cxd4",
      keyIdea: "Avoid main Sicilian theory — IQP position with clear piece play",
    },
  
    // ── FRENCH ────────────────────────────────────────────────
    {
      name: "French — Advance",
      eco: "C02",
      side: "black",
      moves: ["e2e4","e7e6","d2d4","d7d5","e4e5","c7c5","c2c3","b8c6","g1f3","d8b6","a2a3","c5c4"],
      description: "1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6 6.a3 c4",
      keyIdea: "Lock queenside with ...c4, attack the d4-e5 chain from the base",
    },
    {
      name: "French — Winawer",
      eco: "C15",
      side: "black",
      moves: ["e2e4","e7e6","d2d4","d7d5","b1c3","f8b4","e4e5","c7c5","a2a3","b4c3","b2c3","g8e7"],
      description: "1.e4 e6 2.d4 d5 3.Nc3 Bb4 4.e5 c5 5.a3 Bxc3+ 6.bxc3 Ne7",
      keyIdea: "Trade bishop for knight to damage White's pawn structure",
    },
    {
      name: "French — Tarrasch",
      eco: "C03",
      side: "black",
      moves: ["e2e4","e7e6","d2d4","d7d5","b1d2","g8f6","e4e5","f6d7","f1d3","c7c5","c2c3","b8c6","g1e2"],
      description: "1.e4 e6 2.d4 d5 3.Nd2 Nf6 4.e5 Nfd7 5.Bd3 c5 6.c3 Nc6 7.Nge2",
      keyIdea: "Positional — White avoids Winawer pin, plans f4 advance",
    },
  
    // ── CARO-KANN ─────────────────────────────────────────────
    {
      name: "Caro-Kann — Classical",
      eco: "B18",
      side: "black",
      moves: ["e2e4","c7c6","d2d4","d7d5","b1c3","d5e4","c3e4","c8f5","e4g3","f5g6","h2h4","h7h6","g1f3","b8d7"],
      description: "1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Bf5 5.Ng3 Bg6 6.h4 h6 7.Nf3 Nd7",
      keyIdea: "Develop bishop to f5 before ...e6 — the Caro-Kann hallmark",
    },
    {
      name: "Caro-Kann — Advance",
      eco: "B12",
      side: "black",
      moves: ["e2e4","c7c6","d2d4","d7d5","e4e5","c8f5","g1f3","e7e6","f1e2","c6c5","c1e3","c5d4","f3d4"],
      description: "1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6 5.Be2 c5 6.Be3 cxd4 7.Nxd4",
      keyIdea: "Bishop escapes to f5, then undermine the chain with ...c5",
    },
    {
      name: "Caro-Kann — Two Knights",
      eco: "B11",
      side: "black",
      moves: ["e2e4","c7c6","g1f3","d7d5","b1c3","c8g4","h2h3","g4f3","d1f3","e7e6","d2d4","g8f6","f1d3"],
      description: "1.e4 c6 2.Nf3 d5 3.Nc3 Bg4 4.h3 Bxf3 5.Qxf3 e6 6.d4 Nf6 7.Bd3",
      keyIdea: "Trade light bishop early for solid but slightly passive structure",
    },
  
    // ── KING'S INDIAN ─────────────────────────────────────────
    {
      name: "King's Indian — Classical",
      eco: "E98",
      side: "black",
      moves: ["d2d4","g8f6","c2c4","g7g6","b1c3","f8g7","e2e4","d7d6","g1f3","e8g8","f1e2","e7e5","e1g1","b8c6"],
      description: "1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.Be2 e5 7.O-O Nc6",
      keyIdea: "Play ...e5, prepare kingside attack with ...f5",
    },
    {
      name: "King's Indian — Sämisch",
      eco: "E81",
      side: "black",
      moves: ["d2d4","g8f6","c2c4","g7g6","b1c3","f8g7","e2e4","d7d6","f2f3","e8g8","c1e3","e7e5","d4d5","f6h5"],
      description: "1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.f3 O-O 6.Be3 e5 7.d5 Nh5",
      keyIdea: "Against Sämisch — play ...f5 break, knight maneuvers to f4",
    },
    {
      name: "King's Indian — Four Pawns Attack",
      eco: "E76",
      side: "black",
      moves: ["d2d4","g8f6","c2c4","g7g6","b1c3","f8g7","e2e4","d7d6","f2f4","e8g8","g1f3","c7c5"],
      description: "1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.f4 O-O 6.Nf3 c5",
      keyIdea: "White overextends — counterattack with ...c5 immediately",
    },
  ];
  
  // Group openings by parent name (e.g. "Italian Game", "Sicilian")
  export function groupOpenings(openings) {
    const groups = {};
    openings.forEach((opening) => {
      const parent = opening.name.split(" — ")[0];
      if (!groups[parent]) groups[parent] = [];
      groups[parent].push(opening);
    });
    return groups;
  }
  