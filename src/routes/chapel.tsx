import { createFileRoute } from "@tanstack/react-router";
import { Panel } from "@/components/ui";

export const Route = createFileRoute("/chapel")({ component: Chapel });

const desks = [
  {
    name: "Tithe",
    body: "Prepay scrolls. 5 paid receive 6, scaling to 500 paid receiving 1,100. Allocate some into the open round and queue the rest. Closing refunds every unused scroll, including a queued round.",
  },
  {
    name: "Pilgrimage",
    body: "Minimum lock 1,000,000 RISER. Tiers of 7, 30, and 90 days record 20, 60, and 150 faith scrolls per million RISER when the lock starts. Spending faith enters the lottery and does not fill the pot. Early claim reverts.",
  },
  {
    name: "Pay desk",
    body: "Not a bet. Lock vault RISER on a written brief. The first other wallet to submit work can be paid. The poster has 48 hours to pay that wallet or return the funds with a reason. Silence pays the worker.",
  },
  {
    name: "Competition",
    body: "The prize is locked before the first counted bet. The wallet ahead by the most RISER at the end takes it. A tie goes to the wallet with more winning rounds.",
  },
];

function Chapel() {
  return (
    <div className="grid gap-5">
      <div>
        <p className="eyebrow">Off the vault</p>
        <h1 className="page-title">Chapel</h1>
        <p className="lede">
          Scrolls, tithe, and pilgrimage come out of the wallet, not the vault. These desks are not on
          the published house, so no prize is offered.
        </p>
      </div>

      <div className="lotto">
        <div className="lotto-mark">L</div>
        <div>
          <p className="eyebrow">Holy lottery</p>
          <p className="figure-value">Unread</p>
          <p className="lede" style={{ marginTop: 8 }}>
            One scroll is 0.01 RISER. Paying fills the pot. Burning destroys 0.01 RISER and still counts.
            The draw pays 90% to one scroll and carries 10%. An empty pot does not invent a prize.
          </p>
          <p className="eyebrow mt-3">Closed · not sent</p>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        {desks.map((desk) => (
          <Panel key={desk.name}>
            <h2 className="text-base font-bold">{desk.name}</h2>
            <p className="mt-2 text-sm text-muted">{desk.body}</p>
            <p className="eyebrow mt-4">Closed · not sent</p>
          </Panel>
        ))}
      </div>
    </div>
  );
}
