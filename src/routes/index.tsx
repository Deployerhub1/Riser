import { createFileRoute, Link } from "@tanstack/react-router";
import { tables } from "@/data/tables";
import { ZERO } from "@/lib/chain";
import { useFloor } from "@/lib/floor-store";
import { Figure, Panel } from "@/components/ui";

export const Route = createFileRoute("/")({ component: Floor });

function Floor() {
  const houseRead = useFloor((s) => s.houseRead);
  const bank = useFloor((s) => s.bank);
  const burned = useFloor((s) => s.burned);
  const stakerPot = useFloor((s) => s.stakerPot);
  const buyback = useFloor((s) => s.buyback);
  const token = useFloor((s) => s.token);
  const tokenLabel =
    houseRead !== "live" ? "Unread" : !token || token === ZERO ? "Not set" : "Set on the house";

  return (
    <div className="grid gap-6">
      <div>
        <p className="eyebrow">RISE mainnet · chain 4153</p>
        <h1 className="page-title">The floor</h1>
        <p className="lede">
          Twelve tables. Wagers come out of the RISER vault. Wins return to that vault. The token is
          still a placeholder until the Curve address is written onto the house.
        </p>
      </div>

      <Panel>
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
          <Figure label="Bank" value={show(houseRead, bank)} hint={houseRead === "live" && bank === "0" ? "Empty" : "RISER"} />
          <Figure label="Burned" value={show(houseRead, burned)} hint="RISER" />
          <Figure label="Staker pot" value={show(houseRead, stakerPot)} hint="RISER" />
          <Figure label="Buyback" value={show(houseRead, buyback)} hint="RISER" />
        </div>
        <p className="mt-4 text-xs text-muted">RISER: {tokenLabel}. An empty bank stays empty. A failed read stays unread.</p>
      </Panel>

      <ul className="lobby">
        {tables.map((table, i) => (
          <li key={table.id}>
            <Link to="/table/$id" params={{ id: table.id }} className="lobby-card">
              <div className="lobby-art">{String(i + 1).padStart(2, "0")}</div>
              <div className="lobby-body">
                <div>
                  <div className="eyebrow">{table.min} – {table.max} RISER</div>
                  <div className="lobby-name">{table.name}</div>
                  <p className="lobby-line">{table.line}</p>
                </div>
                <span className="arrow" aria-hidden="true">
                  →
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function show(read: "reading" | "live" | "unread", value: string | null) {
  if (read === "reading") return "Reading";
  if (read === "unread" || value == null) return "Unread";
  return value;
}
