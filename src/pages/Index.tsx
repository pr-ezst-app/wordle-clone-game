import { useState, useEffect, useCallback, useRef } from "react";
import Icon from "@/components/ui/icon";

// ─── CONSTANTS ────────────────────────────────────────────────────────────────

const WORD_LIST = [
  "CRANE", "SLATE", "TRACE", "CRATE", "LEAST", "ARISE",
  "STARE", "LATER", "ALTER", "ALERT", "PLACE",
  "SPINE", "PHASE", "GLOBE", "FLAME", "PROUD", "SWIFT",
  "BLAZE", "CRISP", "FROST", "GLOOM", "HAVEN", "IVORY",
  "JOUST", "KNACK", "LUSTY", "MAGIC", "NIFTY", "OZONE",
  "PIXEL", "ROUGE", "SCONE", "TROVE", "ULTRA",
  "VIVID", "WRATH", "YACHT", "ZESTY", "ABBEY",
];

const KEYBOARD_ROWS = [
  ["Q","W","E","R","T","Y","U","I","O","P"],
  ["A","S","D","F","G","H","J","K","L"],
  ["ENTER","Z","X","C","V","B","N","M","⌫"],
];

const GAMES = [
  { id: "wordle", name: "Wordle", emoji: "🟩", desc: "Guess the 5-letter word in 6 tries", players: 1247, color: "var(--neon-green)" },
  { id: "wordsearch", name: "Word Hunt", emoji: "🔍", desc: "Find hidden words in the grid", players: 834, color: "var(--neon-blue)" },
  { id: "anagram", name: "Anagram Rush", emoji: "🔀", desc: "Unscramble words before time runs out", players: 512, color: "var(--neon-yellow)" },
  { id: "spelling", name: "Spell Duel", emoji: "⚔️", desc: "1v1 spelling battle with live opponents", players: 391, color: "var(--neon-pink)" },
  { id: "chains", name: "Word Chains", emoji: "⛓️", desc: "Link words by changing one letter", players: 278, color: "var(--neon-orange)" },
];

const LEADERBOARD = [
  { rank: 1, name: "LexiQueen", score: 9840, wins: 142, streak: 23, country: "🇺🇸" },
  { rank: 2, name: "WordWizard", score: 8720, wins: 128, streak: 15, country: "🇬🇧" },
  { rank: 3, name: "Lex_Luthor", score: 7650, wins: 115, streak: 9, country: "🇩🇪" },
  { rank: 4, name: "VerbViper", score: 6430, wins: 98, streak: 7, country: "🇫🇷" },
  { rank: 5, name: "AlphaBot99", score: 5810, wins: 87, streak: 4, country: "🇯🇵" },
  { rank: 6, name: "SyntaxSam", score: 4990, wins: 76, streak: 3, country: "🇨🇦" },
  { rank: 7, name: "GrammarGuru", score: 4120, wins: 61, streak: 2, country: "🇦🇺" },
  { rank: 8, name: "LetterLord", score: 3750, wins: 55, streak: 1, country: "🇧🇷" },
];

// ─── WORDLE GAME ──────────────────────────────────────────────────────────────

function WordleGame() {
  const [target] = useState(() => WORD_LIST[Math.floor(Math.random() * WORD_LIST.length)]);
  const [guesses, setGuesses] = useState<string[]>([]);
  const [current, setCurrent] = useState("");
  const [gameOver, setGameOver] = useState(false);
  const [shake, setShake] = useState(false);
  const [message, setMessage] = useState("");
  const [letterStates, setLetterStates] = useState<Record<string, "correct"|"present"|"absent">>({});

  const showMessage = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(""), 2500);
  };

  const evaluateGuess = useCallback((guess: string) => {
    const result: ("correct"|"present"|"absent")[] = Array(5).fill("absent");
    const targetArr = target.split("");
    const guessArr = guess.split("");
    const used = Array(5).fill(false);
    guessArr.forEach((l, i) => { if (l === targetArr[i]) { result[i] = "correct"; used[i] = true; } });
    guessArr.forEach((l, i) => {
      if (result[i] === "correct") return;
      const idx = targetArr.findIndex((t, j) => t === l && !used[j]);
      if (idx !== -1) { result[i] = "present"; used[idx] = true; }
    });
    return result;
  }, [target]);

  const submitGuess = useCallback(() => {
    if (current.length < 5) { setShake(true); setTimeout(() => setShake(false), 400); showMessage("Not enough letters"); return; }
    const newGuesses = [...guesses, current];
    setGuesses(newGuesses);
    const result = evaluateGuess(current);
    const newStates = { ...letterStates };
    current.split("").forEach((l, i) => {
      const prev = newStates[l];
      if (!prev || result[i] === "correct" || (result[i] === "present" && prev === "absent")) newStates[l] = result[i];
    });
    setLetterStates(newStates);
    if (current === target) { setGameOver(true); showMessage("Brilliant! 🎉"); }
    else if (newGuesses.length >= 6) { setGameOver(true); showMessage(`The word was ${target}`); }
    setCurrent("");
  }, [current, guesses, target, evaluateGuess, letterStates]);

  const handleKey = useCallback((key: string) => {
    if (gameOver) return;
    if (key === "ENTER") { submitGuess(); return; }
    if (key === "⌫" || key === "BACKSPACE") { setCurrent(c => c.slice(0, -1)); return; }
    if (/^[A-Z]$/.test(key) && current.length < 5) setCurrent(c => c + key);
  }, [gameOver, current, submitGuess]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => handleKey(e.key.toUpperCase());
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleKey]);

  const getTileClass = (guess: string, col: number) => {
    const result = evaluateGuess(guess);
    return result[col] === "correct" ? "tile-correct" : result[col] === "present" ? "tile-present" : "tile-absent";
  };

  return (
    <div className="flex flex-col items-center gap-6">
      {message && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-xl glass-card border border-white/10 font-mono text-sm animate-slide-up whitespace-nowrap">
          {message}
        </div>
      )}
      <div className="flex flex-col gap-1.5">
        {Array.from({ length: 6 }).map((_, row) => {
          const guess = guesses[row];
          const isCurrentRow = row === guesses.length && !gameOver;
          const display = isCurrentRow ? current.padEnd(5, " ") : "";
          return (
            <div key={row} className={`flex gap-1.5 ${isCurrentRow && shake ? "animate-shake" : ""}`}>
              {Array.from({ length: 5 }).map((_, col) => {
                const letter = guess ? guess[col] : (isCurrentRow ? display[col] : "");
                const cls = guess ? getTileClass(guess, col) : (letter?.trim() ? "tile-active" : "");
                return (
                  <div key={col} className={`game-tile ${cls} ${letter?.trim() && isCurrentRow ? "animate-pop-in" : ""}`}>
                    {letter?.trim() || ""}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
      <div className="flex flex-col gap-1.5 w-full max-w-sm">
        {KEYBOARD_ROWS.map((row, ri) => (
          <div key={ri} className="flex gap-1 justify-center">
            {row.map(key => (
              <button key={key} onClick={() => handleKey(key)}
                className={`key-btn ${key === "ENTER" || key === "⌫" ? "px-2 text-xs" : "w-9"} ${
                  letterStates[key] === "correct" ? "key-correct" :
                  letterStates[key] === "present" ? "key-present" :
                  letterStates[key] === "absent" ? "key-absent" : ""
                }`}>
                {key}
              </button>
            ))}
          </div>
        ))}
      </div>
      {gameOver && (
        <button onClick={() => window.location.reload()}
          className="mt-2 px-8 py-3 rounded-xl font-bold text-sm font-mono uppercase tracking-widest"
          style={{ background: "var(--neon-green)", color: "#050d09" }}>
          Play Again
        </button>
      )}
    </div>
  );
}

// ─── WORD HUNT ────────────────────────────────────────────────────────────────

const HUNT_WORDS = ["PIXEL", "CACHE", "QUERY", "PARSE", "TOKEN", "ARRAY"];

function buildGrid(words: string[], size = 10) {
  const grid: string[][] = Array.from({ length: size }, () => Array(size).fill(""));
  const placed: { word: string; cells: [number, number][] }[] = [];
  const dirs = [[0,1],[1,0],[1,1],[0,-1],[-1,0]];
  for (const word of words) {
    let tries = 0;
    while (tries++ < 200) {
      const dir = dirs[Math.floor(Math.random() * dirs.length)];
      const r = Math.floor(Math.random() * size);
      const c = Math.floor(Math.random() * size);
      const cells: [number,number][] = [];
      let ok = true;
      for (let i = 0; i < word.length; i++) {
        const nr = r + dir[0] * i, nc = c + dir[1] * i;
        if (nr < 0 || nr >= size || nc < 0 || nc >= size) { ok = false; break; }
        if (grid[nr][nc] && grid[nr][nc] !== word[i]) { ok = false; break; }
        cells.push([nr, nc]);
      }
      if (ok) { cells.forEach(([r,c], i) => { grid[r][c] = word[i]; }); placed.push({ word, cells }); break; }
    }
  }
  const alpha = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) {
    if (!grid[r][c]) grid[r][c] = alpha[Math.floor(Math.random() * 26)];
  }
  return { grid, placed };
}

function WordHuntGame() {
  const [{ grid, placed }] = useState(() => buildGrid(HUNT_WORDS));
  const [found, setFound] = useState<string[]>([]);
  const [selected, setSelected] = useState<[number,number][]>([]);
  const [dragging, setDragging] = useState(false);

  const isSelected = (r: number, c: number) => selected.some(([sr,sc]) => sr === r && sc === c);
  const isFound = (r: number, c: number) => placed.some(({ word, cells }) => found.includes(word) && cells.some(([cr,cc]) => cr === r && cc === c));

  const endDrag = () => {
    if (selected.length >= 2) {
      const selWord = selected.map(([r,c]) => grid[r][c]).join("");
      const selWordRev = [...selected].reverse().map(([r,c]) => grid[r][c]).join("");
      for (const { word, cells } of placed) {
        if (!found.includes(word)) {
          const placedWord = cells.map(([r,c]) => grid[r][c]).join("");
          if (selWord === placedWord || selWordRev === placedWord) { setFound(f => [...f, word]); break; }
        }
      }
    }
    setDragging(false);
    setSelected([]);
  };

  return (
    <div className="flex flex-col items-center gap-5" onMouseUp={endDrag} onMouseLeave={endDrag}>
      <div className="flex flex-wrap gap-2 justify-center">
        {HUNT_WORDS.map(w => (
          <span key={w} className={`px-3 py-1 rounded-lg font-mono text-xs font-bold uppercase tracking-wider transition-all ${found.includes(w) ? "line-through opacity-30" : ""}`}
            style={found.includes(w) ? {} : { borderColor: "var(--neon-blue)", color: "var(--neon-blue)", border: "1px solid" }}>
            {w}
          </span>
        ))}
      </div>
      <div className="select-none" style={{ display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: "2px" }}>
        {grid.map((row, r) => row.map((letter, c) => (
          <div key={`${r}-${c}`}
            className="flex items-center justify-center font-mono font-bold text-xs rounded cursor-pointer transition-all"
            style={{
              width: 32, height: 32,
              background: isFound(r,c) ? "rgba(96,165,250,0.25)" : isSelected(r,c) ? "rgba(251,191,36,0.25)" : "rgba(255,255,255,0.03)",
              color: isFound(r,c) ? "var(--neon-blue)" : isSelected(r,c) ? "var(--neon-yellow)" : "hsl(215 15% 55%)",
              border: `1px solid ${isFound(r,c) ? "var(--neon-blue)" : isSelected(r,c) ? "var(--neon-yellow)" : "hsl(220 15% 15%)"}`,
            }}
            onMouseDown={() => { setDragging(true); setSelected([[r,c]]); }}
            onMouseEnter={() => { if (dragging) setSelected(prev => [...prev, [r,c]]); }}
          >
            {letter}
          </div>
        )))}
      </div>
      {found.length === HUNT_WORDS.length && (
        <div className="text-xl font-bold neon-text-green animate-slide-up">All words found! 🎉</div>
      )}
    </div>
  );
}

// ─── ANAGRAM RUSH ─────────────────────────────────────────────────────────────

const ANAGRAM_PAIRS = [
  { scrambled: "LACER", answer: "CLEAR" },
  { scrambled: "REATS", answer: "STARE" },
  { scrambled: "TACOS", answer: "COATS" },
  { scrambled: "ELBOW", answer: "BELOW" },
  { scrambled: "TOPED", answer: "DEPOT" },
  { scrambled: "NOTES", answer: "STONE" },
  { scrambled: "LAPSE", answer: "PLEAS" },
  { scrambled: "MEATS", answer: "STEAM" },
];

function AnagramGame() {
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [gameOver, setGameOver] = useState(false);
  const [flash, setFlash] = useState<"correct"|"wrong"|null>(null);
  const pair = ANAGRAM_PAIRS[idx % ANAGRAM_PAIRS.length];

  useEffect(() => {
    if (gameOver) return;
    const t = setInterval(() => setTimeLeft(p => { if (p <= 1) { clearInterval(t); setGameOver(true); return 0; } return p - 1; }), 1000);
    return () => clearInterval(t);
  }, [gameOver]);

  const check = () => {
    if (input.toUpperCase() === pair.answer) {
      setScore(s => s + 100);
      setFlash("correct");
      setTimeout(() => { setFlash(null); setIdx(i => i + 1); setInput(""); }, 500);
    } else {
      setFlash("wrong");
      setTimeout(() => setFlash(null), 400);
    }
  };

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex items-center gap-10">
        <div className="text-center">
          <div className="font-mono text-3xl font-bold" style={{ color: timeLeft < 10 ? "var(--neon-pink)" : "var(--neon-green)" }}>{timeLeft}s</div>
          <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Time</div>
        </div>
        <div className="text-center">
          <div className="font-mono text-3xl font-bold neon-text-yellow">{score}</div>
          <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Score</div>
        </div>
      </div>
      {!gameOver ? (
        <>
          <div className="text-center">
            <div className="text-xs text-muted-foreground uppercase tracking-widest mb-4">Unscramble this word</div>
            <div className="font-mono text-5xl font-bold tracking-[0.35em] transition-all duration-200"
              style={{
                color: flash === "correct" ? "var(--neon-green)" : flash === "wrong" ? "var(--neon-pink)" : "var(--neon-yellow)",
                textShadow: flash ? `0 0 30px currentColor` : "none",
              }}>
              {pair.scrambled}
            </div>
          </div>
          <div className="flex gap-3">
            <input autoFocus value={input}
              onChange={e => setInput(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === "Enter" && check()}
              maxLength={pair.answer.length}
              className="font-mono text-xl text-center w-40 px-4 py-3 rounded-xl bg-transparent uppercase tracking-widest outline-none"
              style={{ border: "2px solid hsl(220 15% 22%)", color: "hsl(210 30% 92%)" }}
              placeholder="_ _ _ _ _"
            />
            <button onClick={check} className="px-6 py-3 rounded-xl font-bold font-mono uppercase tracking-widest text-sm"
              style={{ background: "var(--neon-yellow)", color: "#0d0a00" }}>
              Submit
            </button>
          </div>
        </>
      ) : (
        <div className="text-center animate-slide-up">
          <div className="font-mono text-5xl font-bold neon-text-yellow mb-2">{score}</div>
          <div className="text-muted-foreground mb-6">Final Score</div>
          <button onClick={() => { setScore(0); setTimeLeft(30); setIdx(0); setInput(""); setGameOver(false); }}
            className="px-8 py-3 rounded-xl font-bold font-mono uppercase tracking-widest text-sm"
            style={{ background: "var(--neon-yellow)", color: "#0d0a00" }}>
            Play Again
          </button>
        </div>
      )}
    </div>
  );
}

// ─── SPELL DUEL ───────────────────────────────────────────────────────────────

function SpellDuelGame() {
  const [ready, setReady] = useState(false);
  return (
    <div className="flex flex-col items-center gap-8 py-4">
      <div className="flex gap-8 items-center">
        <div className="text-center glass-card px-6 py-4 rounded-2xl">
          <div className="text-3xl mb-2">🧙</div>
          <div className="font-bold text-sm">You</div>
          <div className="text-xs text-muted-foreground">Lv. 1</div>
        </div>
        <div className="font-mono text-2xl font-bold" style={{ color: "var(--neon-pink)" }}>VS</div>
        <div className="text-center glass-card px-6 py-4 rounded-2xl" style={{ border: "1px solid var(--neon-pink)", boxShadow: "0 0 20px rgba(244,114,182,0.15)" }}>
          <div className="text-3xl mb-2">⚔️</div>
          <div className="font-bold text-sm">WordWizard</div>
          <div className="text-xs text-muted-foreground">Lv. 42</div>
        </div>
      </div>
      {!ready ? (
        <div className="text-center">
          <p className="text-muted-foreground text-sm mb-6 max-w-xs">Same scrambled letters for both players. First to spell a valid word wins the round!</p>
          <button onClick={() => setReady(true)}
            className="px-8 py-3 rounded-xl font-bold font-mono uppercase tracking-widest text-sm"
            style={{ background: "var(--neon-pink)", color: "#0d0008" }}>
            Find Opponent
          </button>
        </div>
      ) : (
        <div className="text-center animate-slide-up">
          <div className="flex items-center gap-2 mb-3 justify-center">
            <div className="pulse-dot" />
            <span className="text-sm text-muted-foreground font-mono">Searching for opponent...</span>
          </div>
          <div className="font-mono text-xs text-muted-foreground">391 players online</div>
        </div>
      )}
    </div>
  );
}

// ─── WORD CHAINS ──────────────────────────────────────────────────────────────

function WordChainsGame() {
  const [chain, setChain] = useState(["COLD"]);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const lastWord = chain[chain.length - 1];

  const diffByOne = (a: string, b: string) => a.length === b.length && a.split("").filter((l, i) => l !== b[i]).length === 1;

  const submit = () => {
    const word = input.toUpperCase();
    if (word.length !== lastWord.length) { setError("Must be same length"); return; }
    if (!diffByOne(lastWord, word)) { setError("Change exactly one letter"); return; }
    if (chain.includes(word)) { setError("Already used!"); return; }
    setChain(c => [...c, word]);
    setInput("");
    setError("");
  };

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="text-center">
        <div className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Change one letter at a time</div>
        <div className="font-mono text-sm" style={{ color: "var(--neon-orange)" }}>Chain: {chain.length} links</div>
      </div>
      <div className="flex flex-col gap-1.5 items-center max-h-52 overflow-y-auto w-full">
        {chain.map((word, i) => (
          <div key={i} className="flex items-center gap-2 animate-fade-in">
            <div className="font-mono font-bold text-base tracking-widest px-5 py-2 rounded-lg"
              style={{
                background: i === chain.length - 1 ? "rgba(251,146,60,0.18)" : "rgba(255,255,255,0.03)",
                color: i === chain.length - 1 ? "var(--neon-orange)" : "hsl(215 15% 48%)",
                border: `1px solid ${i === chain.length - 1 ? "var(--neon-orange)" : "hsl(220 15% 15%)"}`,
              }}>
              {word}
            </div>
          </div>
        ))}
      </div>
      {error && <div className="text-xs font-mono" style={{ color: "var(--neon-pink)" }}>{error}</div>}
      <div className="flex gap-3">
        <input autoFocus value={input}
          onChange={e => setInput(e.target.value.toUpperCase())}
          onKeyDown={e => e.key === "Enter" && submit()}
          maxLength={lastWord.length}
          className="font-mono text-lg text-center w-32 px-4 py-3 rounded-xl bg-transparent uppercase tracking-widest outline-none"
          style={{ border: "2px solid hsl(220 15% 22%)", color: "hsl(210 30% 92%)" }}
          placeholder="4 letters"
        />
        <button onClick={submit} className="px-6 py-3 rounded-xl font-bold font-mono uppercase tracking-widest text-sm"
          style={{ background: "var(--neon-orange)", color: "#0d0500" }}>
          Link
        </button>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────

type Tab = "games" | "leaderboard";
type GameId = "wordle" | "wordsearch" | "anagram" | "spelling" | "chains" | null;

export default function Index() {
  const [tab, setTab] = useState<Tab>("games");
  const [activeGame, setActiveGame] = useState<GameId>(null);
  const [onlineCount] = useState(3262);
  const activeGameInfo = GAMES.find(g => g.id === activeGame);

  const renderGame = () => {
    switch (activeGame) {
      case "wordle": return <WordleGame />;
      case "wordsearch": return <WordHuntGame />;
      case "anagram": return <AnagramGame />;
      case "spelling": return <SpellDuelGame />;
      case "chains": return <WordChainsGame />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b" style={{ background: "rgba(8,12,10,0.88)", backdropFilter: "blur(16px)", borderColor: "hsl(220 15% 13%)" }}>
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {activeGame && (
              <button onClick={() => setActiveGame(null)} className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors mr-1">
                <Icon name="ChevronLeft" size={18} />
              </button>
            )}
            <div className="font-extrabold text-xl tracking-tight" style={{ fontFamily: "'Syne', sans-serif" }}>
              Word<span style={{ color: "var(--neon-green)" }}>Arena</span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono"
              style={{ background: "rgba(52,211,153,0.08)", color: "var(--neon-green)", border: "1px solid rgba(52,211,153,0.18)" }}>
              <div className="pulse-dot" style={{ width: 6, height: 6 }} />
              {onlineCount.toLocaleString()} online
            </div>
          </div>
          {!activeGame ? (
            <nav className="flex gap-1 p-1 rounded-xl" style={{ background: "hsl(220 15% 9%)" }}>
              {(["games", "leaderboard"] as Tab[]).map(t => (
                <button key={t} onClick={() => setTab(t)}
                  className="px-4 py-2 rounded-lg text-sm font-semibold transition-all"
                  style={tab === t ? { background: "hsl(220 15% 17%)", color: "hsl(210 30% 92%)" } : { color: "hsl(215 15% 45%)" }}>
                  {t === "games" ? "🎮 Games" : "🏆 Leaderboard"}
                </button>
              ))}
            </nav>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-lg">{activeGameInfo?.emoji}</span>
              <span className="font-bold text-sm">{activeGameInfo?.name}</span>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {activeGame ? (
          <div className="animate-fade-in">
            <div className="glass-card rounded-2xl p-6 md:p-10 max-w-xl mx-auto">
              {renderGame()}
            </div>
          </div>
        ) : tab === "games" ? (
          <div className="animate-fade-in">
            <div className="mb-8">
              <h1 className="text-3xl font-extrabold mb-2 tracking-tight">
                Play & <span style={{ color: "var(--neon-green)" }}>Compete</span>
              </h1>
              <p className="text-muted-foreground text-sm">Real-time multiplayer word battles. Choose your arena.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {GAMES.map((game, i) => (
                <button key={game.id} onClick={() => setActiveGame(game.id as GameId)}
                  className="group text-left p-5 rounded-2xl glass-card transition-all duration-200 hover:scale-[1.02] hover:-translate-y-0.5"
                  style={{ border: "1px solid hsl(220 15% 13%)", animationDelay: `${i * 60}ms` }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = game.color; (e.currentTarget as HTMLElement).style.boxShadow = `0 0 24px ${game.color}1a`; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "hsl(220 15% 13%)"; (e.currentTarget as HTMLElement).style.boxShadow = "none"; }}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="text-3xl">{game.emoji}</div>
                    <div className="flex items-center gap-1 text-xs font-mono" style={{ color: game.color }}>
                      <div className="pulse-dot" style={{ background: game.color, width: 5, height: 5 }} />
                      {game.players.toLocaleString()}
                    </div>
                  </div>
                  <div className="font-bold text-base mb-1">{game.name}</div>
                  <div className="text-xs text-muted-foreground leading-relaxed">{game.desc}</div>
                  <div className="mt-4 flex items-center gap-1 text-xs font-semibold" style={{ color: game.color }}>
                    Play now <Icon name="ArrowRight" size={12} />
                  </div>
                </button>
              ))}
              <div className="p-5 rounded-2xl opacity-35 cursor-not-allowed"
                style={{ border: "1px dashed hsl(220 15% 17%)", background: "rgba(255,255,255,0.01)" }}>
                <div className="text-3xl mb-3">🔒</div>
                <div className="font-bold text-sm mb-1">Crossword Clash</div>
                <div className="text-xs text-muted-foreground">Coming soon</div>
              </div>
            </div>

            {/* Live Feed */}
            <div className="p-5 rounded-2xl glass-card" style={{ border: "1px solid hsl(220 15% 13%)" }}>
              <div className="flex items-center gap-2 mb-4">
                <div className="pulse-dot" />
                <span className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Live matches</span>
              </div>
              <div className="flex flex-col gap-0">
                {[
                  { p1: "LexiQueen", p2: "SyntaxSam", game: "Wordle", status: "Round 4/6" },
                  { p1: "AlphaBot99", p2: "GrammarGuru", game: "Spell Duel", status: "Ongoing" },
                  { p1: "VerbViper", p2: "LetterLord", game: "Anagram Rush", status: "Final round" },
                ].map((match, i) => (
                  <div key={i} className="flex items-center justify-between py-3 border-b last:border-0"
                    style={{ borderColor: "hsl(220 15% 11%)" }}>
                    <div className="font-mono text-xs">
                      <span style={{ color: "var(--neon-green)" }}>{match.p1}</span>
                      <span className="text-muted-foreground mx-2">vs</span>
                      <span style={{ color: "var(--neon-blue)" }}>{match.p2}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground hidden sm:block">{match.game}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full font-mono"
                        style={{ background: "rgba(52,211,153,0.09)", color: "var(--neon-green)" }}>
                        {match.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="animate-fade-in">
            <div className="mb-8">
              <h1 className="text-3xl font-extrabold mb-2 tracking-tight">
                Hall of <span style={{ color: "var(--neon-yellow)" }}>Fame</span>
              </h1>
              <p className="text-muted-foreground text-sm">Top players across all games this week.</p>
            </div>

            {/* Podium */}
            <div className="flex gap-4 justify-center mb-8 items-end">
              {[LEADERBOARD[1], LEADERBOARD[0], LEADERBOARD[2]].map((p, i) => {
                const heights = ["h-28", "h-36", "h-24"];
                const colors = ["hsl(215 15% 55%)", "#fbbf24", "#fb923c"];
                const labels = ["2nd", "1st", "3rd"];
                return (
                  <div key={p.rank} className="flex flex-col items-center gap-2">
                    <div className="text-center mb-1">
                      <div className="text-xl">{p.country}</div>
                      <div className="font-bold text-xs" style={{ color: colors[i] }}>{p.name}</div>
                      <div className="font-mono text-xs text-muted-foreground">{p.score.toLocaleString()}</div>
                    </div>
                    <div className={`${heights[i]} w-20 flex items-center justify-center rounded-t-xl font-mono font-bold text-sm`}
                      style={{ background: `${colors[i]}18`, border: `1px solid ${colors[i]}33`, color: colors[i] }}>
                      {labels[i]}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Table */}
            <div className="rounded-2xl overflow-hidden" style={{ border: "1px solid hsl(220 15% 13%)" }}>
              <div className="grid grid-cols-12 px-5 py-3 text-xs font-mono uppercase tracking-widest text-muted-foreground"
                style={{ background: "hsl(220 15% 9%)", borderBottom: "1px solid hsl(220 15% 13%)" }}>
                <div className="col-span-1">#</div>
                <div className="col-span-5">Player</div>
                <div className="col-span-2 text-right">Score</div>
                <div className="col-span-2 text-right">Wins</div>
                <div className="col-span-2 text-right">Streak</div>
              </div>
              {LEADERBOARD.map((p, i) => (
                <div key={p.rank} className="grid grid-cols-12 px-5 py-4 items-center hover:bg-white/[0.015] transition-colors"
                  style={{ borderBottom: i < LEADERBOARD.length - 1 ? "1px solid hsl(220 15% 10%)" : "none" }}>
                  <div className={`col-span-1 font-mono font-bold text-sm ${p.rank <= 3 ? `rank-${p.rank}` : "text-muted-foreground"}`}>
                    {p.rank <= 3 ? ["🥇","🥈","🥉"][p.rank - 1] : p.rank}
                  </div>
                  <div className="col-span-5 flex items-center gap-2">
                    <span>{p.country}</span>
                    <span className="font-semibold text-sm">{p.name}</span>
                  </div>
                  <div className="col-span-2 text-right font-mono text-sm" style={{ color: "var(--neon-yellow)" }}>
                    {p.score.toLocaleString()}
                  </div>
                  <div className="col-span-2 text-right font-mono text-sm text-muted-foreground">{p.wins}</div>
                  <div className="col-span-2 text-right font-mono text-sm" style={{ color: p.streak >= 10 ? "var(--neon-green)" : "hsl(215 15% 45%)" }}>
                    {p.streak}🔥
                  </div>
                </div>
              ))}
            </div>
            <p className="text-center text-xs text-muted-foreground mt-4 font-mono">
              Updated daily · {onlineCount.toLocaleString()} active players this week
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
