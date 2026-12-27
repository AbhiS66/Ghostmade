"use client";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useProject } from "../studio/useProject";
import { rupees, servicePlans } from "../studio/data";

const stops = [
  { label: "One location", page: "Visit", action: "Directions and a call", request: "Show the entrance, the nearest landmark, opening hours and a tap-to-call button." },
  { label: "Several branches", page: "Choose a branch", action: "A branch enquiry", request: "Pair each branch with its own hours, directions and reception number." },
  { label: "Home visits", page: "Areas covered", action: "A coverage check", request: "Let people check where we travel and ask about a visit in their neighbourhood." },
];

export function Ticket() {
  const [selected, setSelected] = useState(0);
  const [queue, setQueue] = useState(false);
  const stop = stops[selected];
  const plan = servicePlans[queue ? 1 : 0];
  const project = "I need a website for my Mumbai business. " + stop.request +
    (queue ? " I’d like a private dashboard to review and confirm booking requests." : " Our team will reply directly.");
  const { start, dialogs } = useProject(plan.id, { project });
  return <>
    <div className="local-machine">
      <div>
        <h2>How do customers reach you?</h2>
        <div className="local-keys" role="group" aria-label="Business locations">
          {stops.map((item,i) => <button type="button" key={item.page} aria-pressed={i===selected}
            onClick={() => setSelected(i)}>{item.label}</button>)}
        </div>
        <label><input type="checkbox" checked={queue} onChange={e => setQueue(e.target.checked)} />
          My team needs a login to confirm bookings</label>
      </div>
      <div className="local-ticket">
        <div><span>GM / BOM</span><span>Mumbai</span></div>
        <div role="status">
          <h3>{stop.label}</h3>
          <p>{stop.request}</p>
          <dl>
            <div><dt>Key page</dt><dd>{stop.page}</dd></div>
            <div><dt>Next step</dt><dd>{queue ? "Booking request" : stop.action}</dd></div>
            <div><dt>{queue ? "Site + dashboard" : "1–4 pages"}</dt><dd>{rupees(plan.amount)}</dd></div>
          </dl>
        </div>
        <button className="button" type="button" onClick={() => start(plan.id)}>{plan.action} <ArrowUpRight size={19} aria-hidden="true"/></button>
      </div>
    </div>
    {dialogs}
  </>;
}
