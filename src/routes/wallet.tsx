import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Field, Figure, Ghost, Panel, Pill } from "@/components/ui";
import { ZERO } from "@/lib/chain";
import { useFloor } from "@/lib/floor-store";

export const Route = createFileRoute("/wallet")({ component: WalletPage });

function WalletPage() {
  const account = useFloor((s) => s.account);
  const eth = useFloor((s) => s.eth);
  const vault = useFloor((s) => s.vault);
  const walletRiser = useFloor((s) => s.walletRiser);
  const token = useFloor((s) => s.token);
  const connect = useFloor((s) => s.connect);
  const deposit = useFloor((s) => s.deposit);
  const withdraw = useFloor((s) => s.withdraw);
  const [amount, setAmount] = useState("1");
  const tokenSet = Boolean(token && token !== ZERO);

  return (
    <div className="grid gap-5">
      <div>
        <p className="eyebrow">Your seat</p>
        <h1 className="page-title">Wallet</h1>
        <p className="lede">
          Vault RISER is what the tables spend. Wallet RISER sits outside the vault. Locks and faith
          are shown here. Scrolls do not come out of the vault.
        </p>
      </div>

      {!account ? (
        <Panel>
          <p>No account. Connect opens the picker. Disconnect forgets it.</p>
          <Pill className="mt-4" onClick={() => void connect()}>
            Connect
          </Pill>
        </Panel>
      ) : (
        <Panel>
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
            <Figure label="Vault" value={vault ?? "Reading"} hint="RISER" />
            <Figure
              label="Wallet"
              value={tokenSet ? (walletRiser ?? "Reading") : "Not set"}
              hint={tokenSet ? "RISER" : "Curve token not written"}
            />
            <Figure label="Gas" value={eth ?? "Reading"} hint="ETH, not a wager" />
            <Figure label="Faith" value="Not on contract" hint="Pilgrimage scrolls" />
          </div>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
            <label className="grid flex-1 gap-1">
              <span className="label">Amount</span>
              <Field inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} aria-label="RISER amount" />
            </label>
            <Pill disabled={!tokenSet} onClick={() => void deposit(amount)}>
              Deposit
            </Pill>
            <Ghost disabled={!tokenSet} onClick={() => void withdraw(amount)}>
              Withdraw
            </Ghost>
          </div>
          {!tokenSet ? (
            <p className="mt-3 text-xs text-muted">
              Deposit and withdraw stay shut until the owner sets the RISER address.
            </p>
          ) : null}
        </Panel>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        <Lock term="7 days" weight="1.0" />
        <Lock term="30 days" weight="1.5" />
        <Lock term="90 days" weight="2.0" />
      </div>
      <p className="lede">
        One wallet may hold all three locks. The 10% staker share is divided by weight. Early unlock
        reverts. At maturity the principal returns. There is no APY. Lock calls are not on this house
        yet, so none can be sent.
      </p>
    </div>
  );
}

function Lock({ term, weight }: { term: string; weight: string }) {
  return (
    <Panel>
      <div className="eyebrow">{term}</div>
      <div className="figure-value">{weight}</div>
      <p className="figure-hint">Weight. Principal not locked.</p>
    </Panel>
  );
}
