import { useState } from "react";
import { statedExactSum, type TableDef, WAYS } from "@/data/tables";
import { cn } from "@/lib/utils";

const REDS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);

export function Board({ table }: { table: TableDef }) {
  const [intent, setIntent] = useState("No side marked.");
  const [stake, setStake] = useState(table.min.replace(",", ""));

  return (
    <div className="game-layout">
      <div>
        <article className="felt-card">
          <div className="felt-top">
            <h2 className="felt-name">{table.name}</h2>
            <span className="status">
              <span className="dot" />
              Idle
            </span>
          </div>
          <div className="stage">
            {table.id === "roulette" && <Wheel />}
            {table.id === "dice" && (
              <div className="flex gap-3">
                <Die face={1} />
                <Die face={1} />
              </div>
            )}
            {table.id === "slots" && <Machine />}
            {table.id === "plinko" && <PlinkoBoard />}
            {(table.id === "blackjack" || table.id === "two-seat" || table.id === "holdem" || table.id === "heads-up") && (
              <CardRow id={table.id} />
            )}
            {table.id === "baccarat" && <CardRow id="baccarat" />}
            {table.id === "hilo" && <CardRow id="hilo" />}
            {table.id === "mines" && <MineGrid />}
            {table.id === "keno" && <KenoHint />}
            <div className="text-center">
              <div className="stage-num">—</div>
              <div className="stage-label">No result</div>
            </div>
          </div>
        </article>

        <div className="controls">
          <div className="grid gap-3">
            <label className="grid gap-1">
              <span className="label">Stake · RISER · {table.min} to {table.max}</span>
              <input className="field" inputMode="decimal" value={stake} onChange={(e) => setStake(e.target.value)} aria-label="Stake in RISER" />
            </label>
            {table.id === "roulette" && <Roulette onIntent={setIntent} />}
            {table.id === "dice" && <Dice onIntent={setIntent} />}
            {table.id === "slots" && <Paytable />}
            {table.id === "plinko" && <Risk onIntent={setIntent} />}
            {table.id === "keno" && <Keno onIntent={setIntent} />}
            {table.id === "baccarat" && <Sides labels={["Player", "Banker", "Tie"]} onIntent={setIntent} />}
            {table.id === "hilo" && <Sides labels={["Higher", "Lower"]} onIntent={setIntent} />}
            {table.id === "mines" && (
              <p className="text-xs text-muted">25 tiles, 3 mines. A tile is not safe until a callback. None is sent.</p>
            )}
            <p className="mono text-xs text-muted">{intent}</p>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className="pill" disabled>
                Play
              </button>
              <span className="text-xs text-muted">
                Stake {stake || "—"} RISER. Result none. Payout none. This table does not settle yet.
              </span>
            </div>
          </div>
        </div>
      </div>
      <aside className="side-rail">
        <h2>Stated rules</h2>
        <ul>
          {table.rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-muted">A gain is lime and a loss is wine only after RISE settles the bet.</p>
      </aside>
    </div>
  );
}

function Die({ face }: { face: number }) {
  const on = new Set(
    face === 1 ? [4] : face === 2 ? [0, 8] : face === 3 ? [0, 4, 8] : face === 4 ? [0, 2, 6, 8] : face === 5 ? [0, 2, 4, 6, 8] : [0, 2, 3, 5, 6, 8],
  );
  return (
    <div className="die" aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => (
        <span key={i} className={cn("pip", !on.has(i) && "off")} />
      ))}
    </div>
  );
}

function Wheel() {
  const stops = Array.from({ length: 37 }, (_, n) => {
    const color = n === 0 ? "#238052" : REDS.has(n) ? "#9e3f41" : "#141b17";
    return `${color} ${(n / 37) * 360}deg ${((n + 1) / 37) * 360}deg`;
  }).join(", ");
  return (
    <div className="wheel-wrap" aria-hidden="true">
      <div className="pointer" />
      <div className="wheel" style={{ background: `conic-gradient(${stops})` }} />
    </div>
  );
}

function Machine() {
  return (
    <div className="machine" aria-hidden="true">
      {["7", "—", "—"].map((glyph, i) => (
        <div key={i} className="reel">
          {glyph}
        </div>
      ))}
    </div>
  );
}

function Paytable() {
  const rows = [
    ["7 7 7", "25×"],
    ["BAR BAR BAR", "10×"],
    ["GEM or BELL", "5×"],
    ["Other triple", "2×"],
    ["Any pair", "1.5×"],
  ];
  return (
    <ul>
      {rows.map(([name, pay]) => (
        <li key={name} className="flex justify-between border-t border-line py-1 text-xs">
          <span>{name}</span>
          <span className="mono text-parchment">{pay}</span>
        </li>
      ))}
    </ul>
  );
}

function PlinkoBoard() {
  const pegs = [];
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < row + 3; col++) {
      pegs.push({
        row,
        col,
        left: `calc(50% - ${(row + 2) * 8}px + ${col * 16}px)`,
        top: 16 + row * 18,
      });
    }
  }
  return (
    <div>
      <div className="plinko" aria-hidden="true">
        {pegs.map((peg) => (
          <span key={`${peg.row}-${peg.col}`} className="peg" style={{ left: peg.left, top: peg.top }} />
        ))}
        <span className="ball" />
      </div>
      <div className="mt-2 grid grid-cols-9 gap-1">
        {Array.from({ length: 9 }, (_, i) => (
          <div key={i} className="bucket" />
        ))}
      </div>
    </div>
  );
}

function Risk({ onIntent }: { onIntent: (s: string) => void }) {
  const [risk, setRisk] = useState<string | null>(null);
  return (
    <div className="grid grid-cols-3 gap-1">
      {["low", "medium", "high"].map((board) => (
        <button
          key={board}
          type="button"
          className={cn("pick", risk === board && "is-on")}
          onClick={() => {
            setRisk(board);
            onIntent(`Marked the ${board} board. Ball has not dropped. Not sent.`);
          }}
        >
          {board}
        </button>
      ))}
    </div>
  );
}

function Roulette({ onIntent }: { onIntent: (s: string) => void }) {
  const [pick, setPick] = useState<string | null>(null);
  const choose = (label: string) => {
    setPick(label);
    onIntent(`Marked ${label}. Not sent.`);
  };
  return (
    <div>
      <div className="grid grid-cols-6 gap-1 sm:grid-cols-10">
        {Array.from({ length: 37 }, (_, n) => (
          <button key={n} type="button" className={cn("pick", pick === `straight ${n}` && "is-on")} onClick={() => choose(`straight ${n}`)}>
            {n}
          </button>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-2 gap-1 sm:grid-cols-4">
        {["red", "black", "even", "odd", "1st dozen", "2nd dozen", "3rd dozen"].map((side) => (
          <button key={side} type="button" className={cn("pick", pick === side && "is-on")} onClick={() => choose(side)}>
            {side}
          </button>
        ))}
      </div>
    </div>
  );
}

function Dice({ onIntent }: { onIntent: (s: string) => void }) {
  const [pick, setPick] = useState<string | null>(null);
  return (
    <div className="grid gap-1">
      <div className="grid grid-cols-3 gap-1">
        <button type="button" className={cn("pick", pick === "under" && "is-on")} onClick={() => { setPick("under"); onIntent("Marked under 7. Stated pay 2.30×. Not sent."); }}>
          Under 7
        </button>
        <button type="button" className={cn("pick", pick === "over" && "is-on")} onClick={() => { setPick("over"); onIntent("Marked over 7. Stated pay 2.30×. Not sent."); }}>
          Over 7
        </button>
        <button type="button" className={cn("pick", pick === "seven" && "is-on")} onClick={() => { setPick("seven"); onIntent("Marked exact 7. Stated pay 5.76×. Not sent."); }}>
          Exact 7
        </button>
      </div>
      <div className="grid grid-cols-6 gap-1">
        {Array.from({ length: 11 }, (_, i) => i + 2).map((sum) => (
          <button
            key={sum}
            type="button"
            className={cn("pick", pick === `sum ${sum}` && "is-on")}
            onClick={() => {
              setPick(`sum ${sum}`);
              const pay = statedExactSum(sum);
              onIntent(`Marked sum ${sum}. ${WAYS[sum]} ways. Stated pay ${pay?.toFixed(2)}×. Not sent.`);
            }}
          >
            {sum}
          </button>
        ))}
      </div>
    </div>
  );
}

function Keno({ onIntent }: { onIntent: (s: string) => void }) {
  const [picks, setPicks] = useState<number[]>([]);
  return (
    <div className="grid grid-cols-8 gap-1">
      {Array.from({ length: 40 }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          className={cn("keno", picks.includes(n) && "is-on pick")}
          onClick={() => {
            const next = picks.includes(n) ? picks.filter((x) => x !== n) : picks.length >= 10 ? picks : [...picks, n];
            setPicks(next);
            onIntent(next.length ? `Marked ${[...next].sort((a, b) => a - b).join(", ")}. Not sent.` : "No numbers marked.");
          }}
        >
          {n}
        </button>
      ))}
    </div>
  );
}

function KenoHint() {
  return <p className="text-xs text-muted">Pick 1 to 10. The draw is not run here.</p>;
}

function Sides({ labels, onIntent }: { labels: string[]; onIntent: (s: string) => void }) {
  const [side, setSide] = useState<string | null>(null);
  return (
    <div className="grid grid-cols-2 gap-1">
      {labels.map((label) => (
        <button
          key={label}
          type="button"
          className={cn("pick", side === label && "is-on")}
          onClick={() => {
            setSide(label);
            onIntent(`Marked ${label}. Not sent.`);
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function MineGrid() {
  return (
    <div className="grid w-full max-w-xs grid-cols-5 gap-1" aria-hidden="true">
      {Array.from({ length: 25 }, (_, i) => (
        <div key={i} className="mine" />
      ))}
    </div>
  );
}

function CardRow({ id }: { id: string }) {
  const cards =
    id === "baccarat"
      ? [
          ["P", "spade"],
          ["B", "heart"],
        ]
      : id === "hilo"
        ? [["?", "spade"]]
        : id === "holdem" || id === "heads-up"
          ? [
              ["A", "spade"],
              ["K", "heart"],
            ]
          : id === "two-seat"
            ? [
                ["?", "spade"],
                ["?", "diamond"],
              ]
            : [
                ["?", "spade"],
                ["?", "heart"],
              ];
  return (
    <div className="flex gap-2" aria-hidden="true">
      {cards.map(([rank, suit], i) => (
        <div key={i} className={cn("card-face", suit)}>
          {rank}
        </div>
      ))}
    </div>
  );
}
