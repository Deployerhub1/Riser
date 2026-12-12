import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Field, Figure, Panel, Pill } from "@/components/ui";
import { EXPLORER, HOUSE, ZERO } from "@/lib/chain";
import { useFloor } from "@/lib/floor-store";
import { shortAddr } from "@/lib/utils";

export const Route = createFileRoute("/house")({ component: HousePage });

function HousePage() {
  const account = useFloor((s) => s.account);
  const owner = useFloor((s) => s.owner);
  const houseRead = useFloor((s) => s.houseRead);
  const bank = useFloor((s) => s.bank);
  const burned = useFloor((s) => s.burned);
  const nonce = useFloor((s) => s.nonce);
  const stakerPot = useFloor((s) => s.stakerPot);
  const buyback = useFloor((s) => s.buyback);
  const dead = useFloor((s) => s.dead);
  const token = useFloor((s) => s.token);
  const setToken = useFloor((s) => s.setToken);
  const setDead = useFloor((s) => s.setDead);
  const fundBank = useFloor((s) => s.fundBank);
  const [tokenInput, setTokenInput] = useState("");
  const [deadInput, setDeadInput] = useState("");
  const [fund, setFund] = useState("");

  const isOwner = Boolean(account && owner && account.toLowerCase() === owner.toLowerCase());
  const tokenSet = Boolean(token && token !== ZERO);

  if (houseRead === "reading") {
    return <p className="text-muted">Reading the owner from the house.</p>;
  }
  if (!isOwner) {
    return (
      <div>
        <p className="eyebrow">Owner only</p>
        <h1 className="page-title">House desk closed</h1>
        <p className="lede">This page opens only when the owner wallet is connected. The owner is {shortAddr(owner)}.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <div>
        <p className="eyebrow">Owner</p>
        <h1 className="page-title">House</h1>
        <p className="lede">One owner. That address funds the bank. There is no second signer.</p>
      </div>
      <Panel>
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">
          <Figure label="Bank" value={bank ?? "Unread"} hint={bank === "0" ? "Empty" : "RISER"} />
          <Figure label="Burned" value={burned ?? "Unread"} hint="RISER" />
          <Figure label="Nonce" value={nonce ?? "Unread"} />
          <Figure label="Staker pot" value={stakerPot ?? "Unread"} hint="RISER" />
          <Figure label="Buyback" value={buyback ?? "Unread"} hint="RISER" />
          <Figure label="Dead wallet" value={shortAddr(dead)} />
        </div>
        <p className="mt-4 text-xs text-muted">
          Contract{" "}
          <a className="text-lime" href={`${EXPLORER}/address/${HOUSE}`}>
            {HOUSE}
          </a>
        </p>
      </Panel>

      <Panel>
        <h2 className="text-base font-bold">RISER address</h2>
        <p className="mt-2 text-xs text-muted">
          {tokenSet ? `Already set to ${token}. It cannot be replaced.` : "Paste the Curve token. This can be set once."}
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="grid flex-1 gap-1">
            <span className="label">Token</span>
            <Field
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="0x…"
              disabled={tokenSet}
              aria-label="RISER token address"
            />
          </label>
          <Pill disabled={tokenSet || !tokenInput} onClick={() => void setToken(tokenInput.trim())}>
            Set token
          </Pill>
        </div>
      </Panel>

      <Panel>
        <h2 className="text-base font-bold">Dead wallet</h2>
        <p className="mt-2 text-xs text-muted">Set once. 15% of a net loss is sent here.</p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="grid flex-1 gap-1">
            <span className="label">Address</span>
            <Field value={deadInput} onChange={(e) => setDeadInput(e.target.value)} placeholder="0x…" aria-label="Dead wallet" />
          </label>
          <Pill disabled={!deadInput} onClick={() => void setDead(deadInput.trim())}>
            Set dead wallet
          </Pill>
        </div>
      </Panel>

      <Panel>
        <h2 className="text-base font-bold">Fund the bank</h2>
        <p className="mt-2 text-xs text-muted">Wins are paid from this balance. Funding needs the token set and an approval.</p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="grid flex-1 gap-1">
            <span className="label">Amount</span>
            <Field inputMode="decimal" value={fund} onChange={(e) => setFund(e.target.value)} placeholder="Amount" aria-label="Bank funding amount" />
          </label>
          <Pill disabled={!tokenSet || !fund} onClick={() => void fundBank(fund)}>
            Fund
          </Pill>
        </div>
      </Panel>
    </div>
  );
}
