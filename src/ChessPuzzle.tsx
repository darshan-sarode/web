import { Chess, type Square } from "chess.js";
import { useEffect, useMemo, useRef, useState } from "react";
import { chessChallengeUrl, chessProfileUrl } from "./data";

type Puzzle = {
  title: string;
  fen: string;
  moves: string[];
  url?: string;
  source: "Chess.com daily" | "field collection";
};

const localPuzzles: Omit<Puzzle, "source">[] = [
  {
    title: "Under the surface",
    fen: "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1",
    moves: ["f7g7"],
  },
  {
    title: "A quiet net",
    fen: "k7/2Q5/1K6/8/8/8/8/8 w - - 0 1",
    moves: ["c7b7"],
  },
  {
    title: "Ice-bound",
    fen: "7k/4Q3/5K2/8/8/8/8/8 w - - 0 1",
    moves: ["e7g7"],
  },
];

type DailyResponse = {
  title?: string;
  url?: string;
  fen?: string;
  pgn?: string;
};

function dailyIndex(date: string) {
  const day = Math.floor(new Date(`${date}T00:00:00Z`).getTime() / 86_400_000);
  return ((day % localPuzzles.length) + localPuzzles.length) % localPuzzles.length;
}

function parsePgn(fen: string, pgn: string) {
  const game = new Chess(fen);
  const text = pgn
    .replace(/^\s*\[[^\]]+\]\s*$/gm, " ")
    .replace(/\{[^}]*\}/g, " ")
    .replace(/\([^)]*\)/g, " ");
  const moves: string[] = [];

  for (const token of text.split(/\s+/)) {
    const san = token.replace(/^\d+\.(?:\.\.)?/, "").replace(/[!?]+$/, "");
    if (!san || /^(1-0|0-1|1\/2-1\/2|\*|e\.p\.)$/.test(san)) continue;
    const move = game.move(san);
    moves.push(`${move.from}${move.to}${move.promotion ?? ""}`);
  }

  if (moves.length === 0) throw new Error("The daily puzzle did not include a solution line.");
  return moves;
}

async function loadPuzzle(): Promise<Puzzle> {
  const date = new Date().toISOString().slice(0, 10);
  try {
    const response = await fetch("https://api.chess.com/pub/puzzle", {
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`Chess.com responded with ${response.status}.`);
    const daily = (await response.json()) as DailyResponse;
    if (!daily.fen || !daily.pgn) throw new Error("Chess.com returned an incomplete puzzle.");
    return {
      title: daily.title ?? "Daily puzzle",
      fen: daily.fen,
      moves: parsePgn(daily.fen, daily.pgn),
      url: daily.url,
      source: "Chess.com daily",
    };
  } catch (error) {
    console.warn("Could not load the Chess.com daily puzzle; using the offline collection.", error);
    return {
      ...localPuzzles[dailyIndex(date)],
      source: "field collection",
    };
  }
}

function parseUci(move: string) {
  return {
    from: move.slice(0, 2) as Square,
    to: move.slice(2, 4) as Square,
    ...(move.length > 4 ? { promotion: move[4] } : {}),
  };
}

const pieceSymbols: Record<string, string> = {
  wk: "♔",
  wq: "♕",
  wr: "♖",
  wb: "♗",
  wn: "♘",
  wp: "♙",
  bk: "♚",
  bq: "♛",
  br: "♜",
  bb: "♝",
  bn: "♞",
  bp: "♟",
};

export default function ChessPuzzle() {
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null);
  const [game, setGame] = useState<Chess | null>(null);
  const [orientation, setOrientation] = useState<"w" | "b">("w");
  const [moveIndex, setMoveIndex] = useState(0);
  const [selected, setSelected] = useState<Square | null>(null);
  const [hint, setHint] = useState(false);
  const [status, setStatus] = useState("Finding today's puzzle…");
  const [solved, setSolved] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    void loadPuzzle().then((nextPuzzle) => {
      if (!active) return;
      setPuzzle(nextPuzzle);
      const start = new Chess(nextPuzzle.fen);
      setGame(start);
      setOrientation(start.turn());
      setStatus(start.turn() === "w" ? "White to move" : "Black to move");
    }).catch((error: unknown) => {
      console.error("Could not prepare the chess puzzle.", error);
      if (active) setStatus("This puzzle could not be opened.");
    });

    return () => {
      active = false;
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  const legalMoves = useMemo(
    () => (game && selected ? game.moves({ square: selected, verbose: true }).map((move) => move.to) : []),
    [game, selected],
  );
  const files = orientation === "w" ? "abcdefgh" : "hgfedcba";
  const ranks = orientation === "w" ? "87654321" : "12345678";

  const finish = (nextIndex: number, currentFen: string) => {
    if (puzzle && nextIndex >= puzzle.moves.length) {
      setSolved(true);
      setStatus("Puzzle solved. Nice move.");
      return;
    }

    const nextMove = puzzle?.moves[nextIndex];
    if (!puzzle || !nextMove) {
      setStatus("The puzzle line ended unexpectedly.");
      return;
    }

    const expected = parseUci(nextMove);
    const nextGame = new Chess(currentFen);
    nextGame.move(expected);
    setGame(nextGame);
    setMoveIndex(nextIndex + 1);
    setStatus("Good. Now find the next move.");
  };

  const playSquare = (square: Square) => {
    if (!game || !puzzle || solved) return;
    if (selected && legalMoves.includes(square)) {
      const expected = puzzle.moves[moveIndex];
      const chosen = `${selected}${square}`;
      setSelected(null);
      if (expected?.slice(0, 4) !== chosen) {
        setStatus("Not quite. Try another move.");
        timer.current = window.setTimeout(() => {
          setGame(new Chess(puzzle.fen));
          setMoveIndex(0);
          setStatus(puzzle.fen.split(" ")[1] === "b" ? "Black to move" : "White to move");
        }, 850);
        return;
      }

      const nextGame = new Chess(game.fen());
      nextGame.move(parseUci(expected));
      setGame(nextGame);
      const nextIndex = moveIndex + 1;
      if (nextIndex >= puzzle.moves.length) {
        setMoveIndex(nextIndex);
        setSolved(true);
        setStatus("Puzzle solved. Nice move.");
        return;
      }

      setStatus("Good move.");
      timer.current = window.setTimeout(() => finish(nextIndex, nextGame.fen()), 600);
      return;
    }

    const piece = game.get(square);
    setSelected(piece?.color === game.turn() ? square : null);
    if (piece?.color === game.turn()) setStatus("Choose a destination.");
  };

  if (!puzzle || !game) {
    return (
      <div className="puzzle-loading" role="status">
        <span className="pulse-dot" />
        <span>{status}</span>
      </div>
    );
  }

  return (
    <div className="puzzle-wrap">
      <div className="puzzle-heading">
        <div>
          <div className="eyebrow">DAILY SIDE QUEST · {puzzle.source.toUpperCase()}</div>
          <h3>{puzzle.title}</h3>
        </div>
        <span className="puzzle-date">{new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
      </div>

      <div className="chess-layout">
        <div className="chessboard" role="group" aria-label="Interactive chessboard">
          {ranks.split("").flatMap((rank, row) =>
            files.split("").map((file, column) => {
              const square = `${file}${rank}` as Square;
              const piece = game.get(square);
              const isSelected = selected === square;
              const isLegal = legalMoves.includes(square);
              const isHint = hint && puzzle.moves[moveIndex]?.slice(0, 2) === square;
              return (
                <button
                  type="button"
                  key={square}
                  className={`chess-square ${(row + column) % 2 === 0 ? "square-light" : "square-dark"}${isSelected ? " is-selected" : ""}${isLegal ? " is-legal" : ""}${isHint ? " is-hint" : ""}`}
                  onClick={() => playSquare(square)}
                  aria-label={`${square}${piece ? `, ${piece.color === "w" ? "white" : "black"} ${piece.type}` : ""}${isLegal ? ", legal destination" : ""}`}
                >
                  {piece && <span className={`chess-piece ${piece.color === "w" ? "white-piece" : "black-piece"}`}>{pieceSymbols[`${piece.color}${piece.type}`]}</span>}
                  {column === 0 && <span className="board-rank">{rank}</span>}
                  {row === 7 && <span className="board-file">{file}</span>}
                </button>
              );
            }),
          )}
        </div>

        <div className="puzzle-info">
          <div className={`puzzle-status${solved ? " is-solved" : ""}`} role="status">{status}</div>
          <p>Find the forcing line. Select a piece, then its destination.</p>
          <div className="puzzle-actions">
            <button type="button" className="text-button" onClick={() => setHint(true)} disabled={hint || solved}>
              {hint ? "Hint shown" : "Show a hint"}
            </button>
            <button
              type="button"
              className="text-button"
              onClick={() => {
                if (timer.current !== null) window.clearTimeout(timer.current);
                setGame(new Chess(puzzle.fen));
                setMoveIndex(0);
                setSelected(null);
                setHint(false);
                setSolved(false);
                setStatus(puzzle.fen.split(" ")[1] === "b" ? "Black to move" : "White to move");
              }}
            >
              Reset
            </button>
          </div>
          {hint && !solved && (
            <p className="hint-note">Look at the piece on <code>{puzzle.moves[moveIndex]?.slice(0, 2) ?? "—"}</code>.</p>
          )}
          {solved && (
            <>
              <p className="challenge-invite">Want a game? Challenge me on Chess.com.</p>
              <div className="solved-links">
                {puzzle.url && <a href={puzzle.url} target="_blank" rel="noreferrer">See today&apos;s puzzle ↗</a>}
                <a href={chessProfileUrl} target="_blank" rel="noreferrer">View my Chess.com profile ↗</a>
                <a className="challenge-link" href={chessChallengeUrl} target="_blank" rel="noreferrer">Challenge me to a game ↗</a>
              </div>
            </>
          )}
          <div className="puzzle-footnote">
            {puzzle.source === "Chess.com daily"
              ? "Live puzzle · Chess.com Daily Puzzle API"
              : "Offline puzzle · rotates daily when the live source is unavailable"}
          </div>
        </div>
      </div>
    </div>
  );
}
