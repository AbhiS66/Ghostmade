"use client";

import { useState, type ReactNode } from "react";
import { ArrowDown, ArrowUpRight, Eye } from "lucide-react";
import { rupees, servicePlans } from "../studio/data";
import { useProject } from "../studio/useProject";
import { Ghost } from "../studio/marks";
import type { Guide } from "./content";
import { Sample } from "./Sample";
import "./estimate.css";

type Hero = Pick<Guide, "id" | "headline" | "intro" | "tryIt" | "project">;
type Plan = typeof servicePlans[number];

const plans = {
  website: { key: "Website", item: "1–4 public pages", note: "Free preview before payment" },
  dashboard: { key: "Dashboard", item: "Site + 1 workflow", note: "Includes login and database" },
  custom: { key: "Custom", item: "Custom work", note: "Pay for hours worked, up to the agreed cap" },
};

function Estimate({ plan, hours, setPlan, setHours }: {
  plan: Plan; hours: number; setPlan: (plan: Plan) => void; setHours: (hours: number) => void;
}) {
  const custom = plan.id === "custom";
  const total = rupees(plan.amount * (custom ? hours : 1));
  return <div className="estimate-desk">
    <div className="estimate-machine">
      <div className="estimate-label"><Ghost smile /> Ghostmade <i aria-hidden="true" /></div>
      <div className="estimate-keys" role="group" aria-label="Choose your build">
        {servicePlans.map(item => <button type="button" key={item.id} onClick={() => setPlan(item)}
          aria-pressed={plan.id === item.id}>{plans[item.id].key}</button>)}
      </div>
      <div className="estimate-slot" />
    </div>
    <div className="estimate-output">
      <div key={plan.id} className="estimate-receipt">
        <strong>Build estimate</strong>
        <div>{plans[plan.id].item}<span>{rupees(plan.amount)}{custom && "/hr"}</span></div>
        {custom ? <label>Hour cap <b>{hours}</b>
          <input aria-label="Hour cap" type="range" min="1" max="80" value={hours}
            aria-valuetext={hours + (hours === 1 ? " hour" : " hours") + ", " + total + " maximum"}
            onChange={event => setHours(event.target.valueAsNumber)} />
        </label> : <div>Connect your domain<span>₹0</span></div>}
        <div className="estimate-total" aria-live="polite" aria-atomic="true">{custom ? "Maximum" : "Build price"} <b>{total}</b></div>
        <p>{plans[plan.id].note}</p>
        <i aria-hidden="true" />
      </div>
    </div>
  </div>;
}

export function GuideStudio({ guide, children, scope }: { guide: Hero; children: ReactNode; scope: ReactNode }) {
  const [plan, setPlan] = useState<Plan>(servicePlans[0]);
  const [hours, setHours] = useState(5);
  const { start, dialogs } = useProject(plan.id, {
    project: guide.project,
    capHours: plan.id === "custom" ? hours : undefined,
  });
  const budget = guide.id === "budget";
  const request = () => start(plan.id);
  const action = <>
    {plan.id === "website" ? <Eye aria-hidden="true" size={20}/> : <ArrowUpRight aria-hidden="true" size={20}/>}
    {plan.action}
  </>;
  return <>
    <section className="guide-hero" aria-labelledby="guide-title">
      <div className="guide-lead">
        <h1 id="guide-title">{guide.headline[0]} <em>{guide.headline[1]}<span>.</span></em></h1>
        <p>{guide.intro}</p>
        {!budget &&
          <p className="guide-terms"><strong>{rupees(plan.amount)}</strong> for 1–4 pages. Pay if you like the preview.</p>}
      </div>
      <figure className="guide-art" id={budget ? "estimate" : "example"}>
        {guide.id === "budget" ?
          <Estimate plan={plan} hours={hours} setPlan={setPlan} setHours={setHours} /> :
          <Sample id={guide.id} />}
        <figcaption>{!budget && <span>Example</span>}{guide.tryIt}</figcaption>
      </figure>
      <div className="guide-order">
        {budget && <p className="guide-terms">Allow separately for domain registration, hosting and premium effects.</p>}
        <div className="guide-buttons">
          <button className="button orange" onClick={request}>{action}</button>
          <a href="#plan">{budget ? "Cost breakdown" : "Page plan"} <ArrowDown aria-hidden="true" size={17}/></a>
        </div>
      </div>
    </section>
    {children}
    <aside className="guide-scope" aria-label="Choose a service">
      <div>{scope}</div>
      <button className="button dark" onClick={request}>{action}</button>
    </aside>
    {dialogs}
  </>;
}
