import { useState, useCallback, useEffect, useRef } from "react";

// ============================================================
// OPENING DATABASE — deep lines with variations
// ============================================================
const OPENINGS = [
  // ITALIAN GAME
  {
    name:"Italian Game — Giuoco Piano",eco:"C54",side:"white",
    moves:["e2e4","e7e5","g1f3","b8c6","f1c4","f8c5","c2c3","g8f6","d2d4","e5d4","c3d4","c5b4","b1c3"],
    description:"1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 exd4 6.cxd4 Bb4+ 7.Nc3",
    keyIdea:"Gambit the pawn for rapid development and central control"
  },
  {
    name:"Italian Game — Evans Gambit",eco:"C51",side:"white",
    moves:["e2e4","e7e5","g1f3","b8c6","f1c4","f8c5","b2b4","c5b4","c2c3","b4a5","d2d4","e5d4","e1g1"],
    description:"1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Ba5 6.d4 exd4 7.O-O",
    keyIdea:"Sacrifice b-pawn for tempo, open lines, and a crushing attack"
  },
  {
    name:"Italian Game — Two Knights Defense",eco:"C55",side:"white",
    moves:["e2e4","e7e5","g1f3","b8c6","f1c4","g8f6","d2d4","e5d4","e4e5","d7d5","c4b5","f6e4","f3d4"],
    description:"1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.d4 exd4 5.e5 d5 6.Bb5 Ne4 7.Nxd4",
    keyIdea:"After Black plays ...Nf6, White pushes for central space with d4-e5"
  },
  // RUY LOPEZ
  {
    name:"Ruy Lopez — Morphy Defense",eco:"C65",side:"white",
    moves:["e2e4","e7e5","g1f3","b8c6","f1b5","a7a6","b5a4","g8f6","e1g1","f8e7","f1e1","b7b5","a4b3","d7d6","c2c3"],
    description:"1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 d6 8.c3",
    keyIdea:"The main line — prepare d4 advance, maintain long-term pressure on e5"
  },
  {
    name:"Ruy Lopez — Marshall Attack",eco:"C89",side:"black",
    moves:["e2e4","e7e5","g1f3","b8c6","f1b5","a7a6","b5a4","g8f6","e1g1","f8e7","f1e1","b7b5","a4b3","e8g8","c2c3","d7d5"],
    description:"1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 O-O 8.c3 d5",
    keyIdea:"Black sacrifices a pawn with ...d5 for aggressive piece play and attack on White's king"
  },
  {
    name:"Ruy Lopez — Berlin Defense",eco:"C67",side:"black",
    moves:["e2e4","e7e5","g1f3","b8c6","f1b5","g8f6","e1g1","f6e4","d2d4","f8e7","d1e2","e4d6","b5c6","b7c6","d4e5","d6b7"],
    description:"1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.O-O Nxe4 5.d4 Be7 6.Qe2 Nd6 7.Bxc6 bxc6 8.dxe5 Nb7",
    keyIdea:"The Berlin Wall — trade into an endgame where Black's bishop pair compensates"
  },
  // QUEEN'S GAMBIT
  {
    name:"Queen's Gambit Declined",eco:"D35",side:"white",
    moves:["d2d4","d7d5","c2c4","e7e6","b1c3","g8f6","c4d5","e6d5","c1g5","f8e7","e2e3","e8g8","f1d3"],
    description:"1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.cxd5 exd5 5.Bg5 Be7 6.e3 O-O 7.Bd3",
    keyIdea:"Exchange variation — exploit isolated d5 pawn"
  },
  {
    name:"Queen's Gambit Accepted",eco:"D20",side:"white",
    moves:["d2d4","d7d5","c2c4","d5c4","g1f3","g8f6","e2e3","e7e6","f1c4","c7c5","e1g1","a7a6","d1e2"],
    description:"1.d4 d5 2.c4 dxc4 3.Nf3 Nf6 4.e3 e6 5.Bxc4 c5 6.O-O a6 7.Qe2",
    keyIdea:"Recapture pawn naturally, develop with tempo"
  },
  {
    name:"Queen's Gambit — Slav Defense",eco:"D11",side:"black",
    moves:["d2d4","d7d5","c2c4","c7c6","g1f3","g8f6","e2e3","c8f5","c4d5","c6d5","b1c3","e7e6","f1d3","f5d3","d1d3"],
    description:"1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.e3 Bf5 5.cxd5 cxd5 6.Nc3 e6 7.Bd3 Bxd3 8.Qxd3",
    keyIdea:"Develop light bishop before ...e6 — avoid passive QGD bishop"
  },
  // LONDON SYSTEM
  {
    name:"London System — Main Line",eco:"D02",side:"white",
    moves:["d2d4","d7d5","c1f4","g8f6","e2e3","c7c5","c2c3","b8c6","b1d2","e7e6","g1f3","f8d6","f4g3"],
    description:"1.d4 d5 2.Bf4 Nf6 3.e3 c5 4.c3 Nc6 5.Nd2 e6 6.Ngf3 Bd6 7.Bg3",
    keyIdea:"Solid pyramid, retreat bishop to g3, prepare Ne5"
  },
  {
    name:"London System — vs King's Indian",eco:"D02",side:"white",
    moves:["d2d4","g8f6","c1f4","g7g6","e2e3","f8g7","g1f3","e8g8","f1e2","d7d6","e1g1","b8d7","h2h3"],
    description:"1.d4 Nf6 2.Bf4 g6 3.e3 Bg7 4.Nf3 O-O 5.Be2 d6 6.O-O Nbd7 7.h3",
    keyIdea:"Against fianchetto — maintain center, prepare c4 expansion"
  },
  // SICILIAN
  {
    name:"Sicilian — Najdorf",eco:"B90",side:"black",
    moves:["e2e4","c7c5","g1f3","d7d6","d2d4","c5d4","f3d4","g8f6","b1c3","a7a6"],
    description:"1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6",
    keyIdea:"Most popular Sicilian — flexible, prepares ...e5 or ...b5"
  },
  {
    name:"Sicilian — Dragon",eco:"B70",side:"black",
    moves:["e2e4","c7c5","g1f3","d7d6","d2d4","c5d4","f3d4","g8f6","b1c3","g7g6","f1e2","f8g7","e1g1","e8g8"],
    description:"1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be2 Bg7 7.O-O O-O",
    keyIdea:"Fianchetto bishop fires down long diagonal, counterattack queenside"
  },
  {
    name:"Sicilian — Scheveningen",eco:"B80",side:"black",
    moves:["e2e4","c7c5","g1f3","d7d6","d2d4","c5d4","f3d4","g8f6","b1c3","e7e6","f1e2","f8e7","e1g1","e8g8"],
    description:"1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 e6 6.Be2 Be7 7.O-O O-O",
    keyIdea:"Small center with ...e6 and ...d6 — flexible, many transpositions"
  },
  {
    name:"Sicilian — Alapin",eco:"B22",side:"white",
    moves:["e2e4","c7c5","c2c3","d7d5","e4d5","d8d5","d2d4","g8f6","g1f3","c5d4","c3d4"],
    description:"1.e4 c5 2.c3 d5 3.exd5 Qxd5 4.d4 Nf6 5.Nf3 cxd4 6.cxd4",
    keyIdea:"Avoid main Sicilian theory — IQP position with clear piece play"
  },
  // FRENCH
  {
    name:"French — Advance",eco:"C02",side:"black",
    moves:["e2e4","e7e6","d2d4","d7d5","e4e5","c7c5","c2c3","b8c6","g1f3","d8b6","a2a3","c5c4"],
    description:"1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6 6.a3 c4",
    keyIdea:"Lock queenside with ...c4, attack the d4-e5 chain from the base"
  },
  {
    name:"French — Winawer",eco:"C15",side:"black",
    moves:["e2e4","e7e6","d2d4","d7d5","b1c3","f8b4","e4e5","c7c5","a2a3","b4c3","b2c3","g8e7"],
    description:"1.e4 e6 2.d4 d5 3.Nc3 Bb4 4.e5 c5 5.a3 Bxc3+ 6.bxc3 Ne7",
    keyIdea:"Trade bishop for knight to damage White's pawn structure"
  },
  {
    name:"French — Tarrasch",eco:"C03",side:"black",
    moves:["e2e4","e7e6","d2d4","d7d5","b1d2","g8f6","e4e5","f6d7","f1d3","c7c5","c2c3","b8c6","g1e2"],
    description:"1.e4 e6 2.d4 d5 3.Nd2 Nf6 4.e5 Nfd7 5.Bd3 c5 6.c3 Nc6 7.Nge2",
    keyIdea:"Positional — White avoids Winawer pin, plans f4 advance"
  },
  // CARO-KANN
  {
    name:"Caro-Kann — Classical",eco:"B18",side:"black",
    moves:["e2e4","c7c6","d2d4","d7d5","b1c3","d5e4","c3e4","c8f5","e4g3","f5g6","h2h4","h7h6","g1f3","b8d7"],
    description:"1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Bf5 5.Ng3 Bg6 6.h4 h6 7.Nf3 Nd7",
    keyIdea:"Develop bishop to f5 before ...e6 — the Caro-Kann hallmark"
  },
  {
    name:"Caro-Kann — Advance",eco:"B12",side:"black",
    moves:["e2e4","c7c6","d2d4","d7d5","e4e5","c8f5","g1f3","e7e6","f1e2","c6c5","c1e3","c5d4","f3d4"],
    description:"1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6 5.Be2 c5 6.Be3 cxd4 7.Nxd4",
    keyIdea:"Bishop escapes to f5, then undermine the chain with ...c5"
  },
  {
    name:"Caro-Kann — Two Knights",eco:"B11",side:"black",
    moves:["e2e4","c7c6","g1f3","d7d5","b1c3","c8g4","h2h3","g4f3","d1f3","e7e6","d2d4","g8f6","f1d3"],
    description:"1.e4 c6 2.Nf3 d5 3.Nc3 Bg4 4.h3 Bxf3 5.Qxf3 e6 6.d4 Nf6 7.Bd3",
    keyIdea:"Trade light bishop early for solid but slightly passive structure"
  },
  // KING'S INDIAN
  {
    name:"King's Indian — Classical",eco:"E98",side:"black",
    moves:["d2d4","g8f6","c2c4","g7g6","b1c3","f8g7","e2e4","d7d6","g1f3","e8g8","f1e2","e7e5","e1g1","b8c6"],
    description:"1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.Be2 e5 7.O-O Nc6",
    keyIdea:"Play ...e5, prepare kingside attack with ...f5"
  },
  {
    name:"King's Indian — Sämisch",eco:"E81",side:"black",
    moves:["d2d4","g8f6","c2c4","g7g6","b1c3","f8g7","e2e4","d7d6","f2f3","e8g8","c1e3","e7e5","d4d5","f6h5"],
    description:"1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.f3 O-O 6.Be3 e5 7.d5 Nh5",
    keyIdea:"Against Sämisch — play ...f5 break, knight maneuvers to f4"
  },
  {
    name:"King's Indian — Four Pawns Attack",eco:"E76",side:"black",
    moves:["d2d4","g8f6","c2c4","g7g6","b1c3","f8g7","e2e4","d7d6","f2f4","e8g8","g1f3","c7c5"],
    description:"1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.f4 O-O 6.Nf3 c5",
    keyIdea:"White overextends — counterattack with ...c5 immediately"
  },
];

// ============================================================
// CHESS ENGINE
// ============================================================
const INIT_BOARD=[["r","n","b","q","k","b","n","r"],["p","p","p","p","p","p","p","p"],
["","","","","","","",""],["","","","","","","",""],["","","","","","","",""],
["","","","","","","",""],["P","P","P","P","P","P","P","P"],["R","N","B","Q","K","B","N","R"]];
const PS={K:"♔",k:"♚",Q:"♕",q:"♛",R:"♖",r:"♜",B:"♗",b:"♝",N:"♘",n:"♞",P:"♙",p:"♟"};

function cl(b){return b.map(r=>[...r])}
function cr(s){return[8-parseInt(s[1]),s.charCodeAt(0)-97]}
function am(b,m){
  const n=cl(b);const[fr,fc]=cr(m.slice(0,2));const[tr,tc]=cr(m.slice(2,4));
  const p=n[fr][fc];
  if(p.toUpperCase()==="K"&&Math.abs(fc-tc)===2){
    if(tc===6){n[fr][5]=n[fr][7];n[fr][7]="";}
    if(tc===2){n[fr][3]=n[fr][0];n[fr][0]="";}
  }
  n[tr][tc]=p;n[fr][fc]="";return n;
}
function ma(m,b){
  const[fr,fc]=cr(m.slice(0,2));const[tr,tc]=cr(m.slice(2,4));
  const p=b[fr][fc];const pt=p.toUpperCase();const f="abcdefgh";const sq=f[tc]+(8-tr);
  const cap=b[tr][tc]!=="";
  if(pt==="K"&&Math.abs(fc-tc)===2)return tc===6?"O-O":"O-O-O";
  if(pt==="P")return cap?f[fc]+"x"+sq:sq;
  return pt+(cap?"x":"")+sq;
}
function bb(moves,idx){let b=cl(INIT_BOARD);for(let i=0;i<idx;i++)b=am(b,moves[i]);return b;}

// ============================================================
// COMPONENTS
// ============================================================
function Board({board,highlightSquares=[],onSquareClick,selectedSquare,lastMove}){
  const f="abcdefgh";
  return(<div style={{display:"inline-block",border:"3px solid #2a1f14",borderRadius:"4px",overflow:"hidden"}}>
    {board.map((row,ri)=>(<div key={ri} style={{display:"flex"}}>
      {row.map((piece,ci)=>{
        const il=(ri+ci)%2===0;const sq=f[ci]+(8-ri);
        const iH=highlightSquares.includes(sq);const iS=selectedSquare===sq;
        const iF=lastMove&&lastMove.slice(0,2)===sq;const iT=lastMove&&lastMove.slice(2,4)===sq;
        let bg=il?"#f0d9b5":"#b58863";
        if(iS)bg=il?"#f7ec5a":"#dac325";
        else if(iH)bg=il?"#aad576":"#7db33e";
        else if(iF||iT)bg=il?"#cdd26a":"#a9a238";
        return(<div key={ci} onClick={()=>onSquareClick&&onSquareClick(sq)}
          style={{width:52,height:52,background:bg,display:"flex",alignItems:"center",
            justifyContent:"center",cursor:onSquareClick?"pointer":"default",position:"relative",
            transition:"background 0.15s"}}>
          {piece&&<span style={{fontSize:34,lineHeight:1,userSelect:"none",
            color:piece===piece.toUpperCase()?"#fff":"#1a1a1a",
            filter:`drop-shadow(1px 1px 1px rgba(0,0,0,${piece===piece.toUpperCase()?0.3:0.4}))`,
            textShadow:piece===piece.toUpperCase()?"0 0 2px rgba(0,0,0,0.5)":"none",
          }}>{PS[piece]}</span>}
          {ci===0&&<span style={{position:"absolute",top:2,left:3,fontSize:8,
            fontFamily:"'IBM Plex Mono',monospace",color:il?"#b58863":"#f0d9b5",fontWeight:700}}>{8-ri}</span>}
          {ri===7&&<span style={{position:"absolute",bottom:1,right:3,fontSize:8,
            fontFamily:"'IBM Plex Mono',monospace",color:il?"#b58863":"#f0d9b5",fontWeight:700}}>{f[ci]}</span>}
        </div>);
      })}
    </div>))}
  </div>);
}

function ML({moves,cur}){
  return(<div style={{display:"flex",flexWrap:"wrap",gap:"3px 2px",fontFamily:"'IBM Plex Mono',monospace",fontSize:12}}>
    {moves.map((m,i)=>{const mn=Math.floor(i/2)+1;const w=i%2===0;const p=i<cur;const c=i===cur-1;
      return(<span key={i}>{w&&<span style={{color:"#8a7e6b",marginRight:2}}>{mn}.</span>}
        <span style={{color:c?"#e8b931":p?"#d4c9b0":"#5a5244",fontWeight:c?700:400,
          background:c?"rgba(232,185,49,0.12)":"transparent",padding:"1px 3px",borderRadius:3}}>{m}</span>
      </span>);
    })}
  </div>);
}

// ============================================================
// APP
// ============================================================
export default function Trainer() {
  const[mode,setMode]=useState("menu");
  const[oi,setOi]=useState(0);
  const[board,setBoard]=useState(cl(INIT_BOARD));
  const[mi,setMi]=useState(0);
  const[sel,setSel]=useState(null);
  const[fb,setFb]=useState(null);
  const[sc,setSc]=useState({c:0,w:0});
  const[qi,setQi]=useState(0);
  const[qd,setQd]=useState(false);
  const[str,setStr]=useState(0);
  const[flt,setFlt]=useState("all");
  const[srch,setSrch]=useState("");
  const alg=useRef([]);const tr=useRef(null);

  const op=OPENINGS[oi];
  const filt=OPENINGS.filter(o=>{
    const ms=flt==="all"||o.side===flt;
    const msr=!srch||o.name.toLowerCase().includes(srch.toLowerCase());
    return ms&&msr;
  });
  const grp={};filt.forEach(o=>{const p=o.name.split(" — ")[0];if(!grp[p])grp[p]=[];grp[p].push(o);});

  const reset=useCallback(idx=>{
    setBoard(cl(INIT_BOARD));setMi(0);setSel(null);setFb(null);setQi(0);setQd(false);alg.current=[];
    if(idx!==undefined)setOi(idx);
  },[]);

  const fwd=useCallback(()=>{
    if(mi<op.moves.length){const mv=op.moves[mi];alg.current=[...alg.current,ma(mv,board)];
      setBoard(am(board,mv));setMi(p=>p+1);}
  },[oi,mi,board]);

  const bck=useCallback(()=>{
    if(mi>0){setBoard(bb(op.moves,mi-1));alg.current=alg.current.slice(0,-1);setMi(p=>p-1);}
  },[oi,mi]);

  const hq=useCallback(sq=>{
    if(qd)return;const exp=op.moves[qi];if(!exp)return;
    if(!sel){setSel(sq);return;}
    const att=sel+sq;setSel(null);
    if(att===exp){
      alg.current=[...alg.current,ma(att,board)];setBoard(am(board,exp));
      const n=qi+1;setQi(n);
      if(n>=op.moves.length){setFb("perfect");setSc(s=>({...s,c:s.c+1}));setStr(s=>s+1);setQd(true);}
      else{setFb("correct");if(tr.current)clearTimeout(tr.current);tr.current=setTimeout(()=>setFb(null),800);}
    }else{setFb("wrong");setSc(s=>({...s,w:s.w+1}));setStr(0);
      if(tr.current)clearTimeout(tr.current);tr.current=setTimeout(()=>setFb(null),1200);}
  },[sel,qi,board,oi,qd]);

  const nq=useCallback(()=>{
    const pool=OPENINGS.filter(o=>flt==="all"||o.side===flt);
    const idx=OPENINGS.indexOf(pool[Math.floor(Math.random()*pool.length)]);
    reset(idx);setMode("quiz");
  },[flt,reset]);

  useEffect(()=>()=>{if(tr.current)clearTimeout(tr.current);},[]);

  const btn={background:"transparent",border:"1px solid #3d352a",color:"#8a7e6b",
    padding:"8px 16px",borderRadius:4,cursor:"pointer",fontFamily:"'IBM Plex Mono',monospace",fontSize:12};

  return(<>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;600;700&family=IBM+Plex+Mono:wght@400;500;700&display=swap" rel="stylesheet"/>
    <div style={{minHeight:"100vh",background:"linear-gradient(145deg,#1a1610 0%,#2a2318 40%,#1e1a14 100%)",
      color:"#d4c9b0",fontFamily:"'IBM Plex Mono',monospace",padding:"16px"}}>
      <div style={{maxWidth:920,margin:"0 auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",
          borderBottom:"1px solid #3d352a",paddingBottom:10,marginBottom:16}}>
          <h1 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.8rem",fontWeight:700,color:"#e8b931",margin:0}}>
            ♚ Opening Trainer</h1>
          <div style={{display:"flex",gap:8,alignItems:"center"}}>
            {mode!=="menu"&&<span style={{fontSize:10,color:"#5a5244"}}>{OPENINGS.length} lines</span>}
            {mode!=="menu"&&<button onClick={()=>{setMode("menu");reset(0);}} style={{...btn,padding:"4px 12px",fontSize:11}}>← Menu</button>}
          </div>
        </div>

        {mode==="menu"&&<div>
          <div style={{display:"flex",gap:8,marginBottom:12,flexWrap:"wrap",alignItems:"center"}}>
            {["all","white","black"].map(f=>(
              <button key={f} onClick={()=>setFlt(f)} style={{
                background:flt===f?"#e8b931":"transparent",color:flt===f?"#1a1610":"#8a7e6b",
                border:`1px solid ${flt===f?"#e8b931":"#3d352a"}`,padding:"5px 14px",borderRadius:4,
                cursor:"pointer",fontFamily:"inherit",fontSize:11,fontWeight:flt===f?700:400}}>
                {f==="all"?"All":f==="white"?"♔ White":"♚ Black"}</button>
            ))}
            <input value={srch} onChange={e=>setSrch(e.target.value)} placeholder="Search..."
              style={{flex:1,minWidth:120,background:"#252017",border:"1px solid #3d352a",
                color:"#d4c9b0",padding:"5px 10px",borderRadius:4,fontFamily:"inherit",fontSize:11,outline:"none"}}/>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:16,marginBottom:20}}>
            {Object.entries(grp).map(([parent,vars])=>(
              <div key={parent}>
                <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.1rem",fontWeight:600,
                  color:"#c9b97a",marginBottom:6,borderBottom:"1px solid #2a2318",paddingBottom:4}}>
                  {parent}<span style={{fontSize:10,color:"#5a5244",marginLeft:8,fontFamily:"'IBM Plex Mono',monospace"}}>
                    {vars.length} line{vars.length>1?"s":""}</span>
                </div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                  {vars.map(v=>{const idx=OPENINGS.indexOf(v);return(
                    <div key={v.name+v.eco} style={{background:"#252017",border:"1px solid #3d352a",borderRadius:5,
                      padding:"10px 12px",cursor:"pointer",transition:"border-color 0.2s"}}
                      onMouseEnter={e=>e.currentTarget.style.borderColor="#e8b931"}
                      onMouseLeave={e=>e.currentTarget.style.borderColor="#3d352a"}
                      onClick={()=>{reset(idx);setMode("study");}}>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                        <span style={{fontSize:12,fontWeight:500,color:"#e8d9a0"}}>{v.name.split(" — ")[1]||v.name}</span>
                        <span style={{fontSize:9,color:"#5a5244",border:"1px solid #3d352a",padding:"1px 5px",borderRadius:3}}>{v.eco}</span>
                      </div>
                      <div style={{fontSize:10,color:"#8a7e6b",lineHeight:1.4}}>{v.keyIdea}</div>
                      <div style={{fontSize:9,color:v.side==="white"?"#c9b97a":"#8a9eb0",marginTop:4}}>
                        {v.side==="white"?"♔":"♚"} {v.side} · {v.moves.length} moves</div>
                    </div>);})}
                </div>
              </div>
            ))}
          </div>
          <button onClick={nq} style={{width:"100%",padding:"12px",background:"linear-gradient(135deg,#e8b931,#c9a028)",
            color:"#1a1610",border:"none",borderRadius:6,fontFamily:"'Cormorant Garamond',serif",fontSize:"1.15rem",
            fontWeight:700,cursor:"pointer"}}>⚡ Quiz Mode — Random Opening</button>
        </div>}

        {mode==="study"&&<div style={{display:"flex",gap:20,flexWrap:"wrap"}}>
          <div>
            <Board board={board} lastMove={mi>0?op.moves[mi-1]:null}/>
            <div style={{display:"flex",gap:6,marginTop:10,justifyContent:"center"}}>
              <button onClick={()=>reset(oi)} style={btn}>⟲</button>
              <button onClick={bck} disabled={mi===0} style={{...btn,opacity:mi===0?0.4:1}}>←</button>
              <button onClick={fwd} disabled={mi>=op.moves.length}
                style={{...btn,background:mi>=op.moves.length?"transparent":"#e8b931",
                  color:mi>=op.moves.length?"#8a7e6b":"#1a1610",fontWeight:700,
                  opacity:mi>=op.moves.length?0.4:1}}>→</button>
            </div>
          </div>
          <div style={{flex:1,minWidth:220}}>
            <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.3rem",fontWeight:700,color:"#e8b931",marginBottom:2}}>
              {op.name}</div>
            <div style={{fontSize:10,color:"#5a5244",marginBottom:10}}>{op.eco} · {op.side} · {op.moves.length} moves</div>
            <div style={{background:"#252017",border:"1px solid #3d352a",borderRadius:5,padding:10,marginBottom:10}}>
              <div style={{fontSize:10,color:"#8a7e6b",marginBottom:4}}>MOVES</div>
              <ML moves={alg.current} cur={mi}/>
              {mi>=op.moves.length&&<div style={{marginTop:6,padding:"5px 8px",background:"rgba(232,185,49,0.1)",
                borderRadius:4,fontSize:11,color:"#e8b931"}}>✓ Complete</div>}
            </div>
            <div style={{background:"#252017",border:"1px solid #3d352a",borderRadius:5,padding:10,marginBottom:10}}>
              <div style={{fontSize:10,color:"#8a7e6b",marginBottom:4}}>KEY IDEA</div>
              <div style={{fontSize:12,color:"#d4c9b0",lineHeight:1.5}}>{op.keyIdea}</div>
            </div>
            <div style={{background:"#252017",border:"1px solid #3d352a",borderRadius:5,padding:10,marginBottom:10}}>
              <div style={{fontSize:10,color:"#8a7e6b",marginBottom:4}}>NOTATION</div>
              <div style={{fontSize:11,color:"#8a7e6b",lineHeight:1.5}}>{op.description}</div>
            </div>
            {(()=>{const par=op.name.split(" — ")[0];
              const sib=OPENINGS.filter(o=>o.name.startsWith(par)&&o!==op);
              if(!sib.length)return null;
              return(<div><div style={{fontSize:10,color:"#5a5244",marginBottom:4}}>OTHER LINES</div>
                <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
                  {sib.map(s=>{const si=OPENINGS.indexOf(s);
                    return(<button key={si} onClick={()=>{reset(si);setMode("study");}}
                      style={{...btn,padding:"3px 8px",fontSize:10}}>{s.name.split(" — ")[1]||s.name}</button>);})}
                </div></div>);
            })()}
          </div>
        </div>}

        {mode==="quiz"&&<div style={{display:"flex",gap:20,flexWrap:"wrap"}}>
          <div>
            <Board board={board} onSquareClick={hq} selectedSquare={sel}
              lastMove={qi>0?op.moves[qi-1]:null}/>
            <div style={{height:5,marginTop:6,borderRadius:3,overflow:"hidden",background:"#252017"}}>
              <div style={{width:`${(qi/op.moves.length)*100}%`,height:"100%",
                background:fb==="wrong"?"#c44":"linear-gradient(90deg,#e8b931,#7db33e)",
                transition:"width 0.3s",borderRadius:3}}/></div>
          </div>
          <div style={{flex:1,minWidth:220}}>
            <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.3rem",fontWeight:700,
              color:"#e8b931",marginBottom:2}}>Play the {op.name}</div>
            <div style={{fontSize:10,color:"#5a5244",marginBottom:12}}>
              Click pieces to make moves · {op.side} · {op.moves.length} moves</div>
            <div style={{background:"#252017",border:"1px solid #3d352a",borderRadius:5,
              padding:10,marginBottom:10,minHeight:40}}>
              <ML moves={alg.current} cur={qi}/>
              <div style={{fontSize:11,color:"#5a5244",marginTop:4}}>
                Move {Math.min(qi+1,op.moves.length)} of {op.moves.length}</div>
            </div>
            {fb==="correct"&&<div style={{padding:"6px 10px",background:"rgba(125,179,62,0.15)",
              border:"1px solid rgba(125,179,62,0.3)",borderRadius:5,color:"#7db33e",fontSize:12,marginBottom:10}}>✓ Correct</div>}
            {fb==="wrong"&&<div style={{padding:"6px 10px",background:"rgba(204,68,68,0.15)",
              border:"1px solid rgba(204,68,68,0.3)",borderRadius:5,color:"#c44",fontSize:12,marginBottom:10}}>✗ Try again</div>}
            {fb==="perfect"&&<div style={{padding:"10px",background:"rgba(232,185,49,0.12)",
              border:"1px solid rgba(232,185,49,0.3)",borderRadius:5,marginBottom:10,textAlign:"center"}}>
              <div style={{fontSize:22,marginBottom:2}}>🏆</div>
              <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.1rem",color:"#e8b931",fontWeight:700}}>Perfect!</div>
              <div style={{fontSize:10,color:"#8a7e6b",marginTop:2}}>{op.name} · Streak: {str}</div>
            </div>}
            <div style={{display:"flex",gap:12,marginBottom:12,fontSize:11,color:"#5a5244"}}>
              <span>✓ {sc.c}</span><span>✗ {sc.w}</span><span>🔥 {str}</span></div>
            {!qd&&<button onClick={()=>{
              const mv=op.moves[qi];setFb("wrong");setSc(s=>({...s,w:s.w+1}));setStr(0);
              alg.current=[...alg.current,ma(mv,board)];setBoard(am(board,mv));
              setQi(p=>{const n=p+1;if(n>=op.moves.length)setQd(true);return n;});
              setTimeout(()=>setFb(null),1000);
            }} style={{...btn,fontSize:10,padding:"4px 10px"}}>Show move</button>}
            {qd&&<button onClick={nq} style={{width:"100%",padding:"10px",
              background:"linear-gradient(135deg,#e8b931,#c9a028)",color:"#1a1610",border:"none",
              borderRadius:5,fontFamily:"'Cormorant Garamond',serif",fontSize:"1.05rem",
              fontWeight:700,cursor:"pointer"}}>Next Opening →</button>}
          </div>
        </div>}
      </div>
    </div>
  </>);
}
