"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Check, Plus, Printer, Scissors } from "lucide-react";
import { effectPricing, includedEffects } from "@/lib/effects";
import { salesEmail } from "@/lib/site";
import { rupees, servicePlans } from "../studio/data";
import { Ghost } from "../studio/marks";
import { useProject } from "../studio/useProject";
import type { Guide } from "./content";
import "./estimate.css";

type Plan = typeof servicePlans[number];

const plans = {
  website: { key: "Website", item: "1–4 public pages", note: "Free preview before payment" },
  dashboard: { key: "Dashboard", item: "Site + 1 workflow", note: "Includes login and database" },
  custom: { key: "Custom", item: "Custom work", note: "Pay for hours worked, up to the agreed cap" },
};

function Estimate({ plan, hours, setPlan, setHours }: {
  plan: Plan; hours: number; setPlan: (plan: Plan) => void; setHours: (hours: number) => void;
}) {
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
      {/* Stack the slips in one grid cell so even wrapped notes reserve their full height. */}
      {servicePlans.map(item => {
        const custom = item.id === "custom";
        const total = rupees(item.amount * (custom ? hours : 1));
        return <div key={item.id} className="estimate-receipt" aria-hidden={plan.id !== item.id}>
          <strong>Build estimate</strong>
          <div>{plans[item.id].item}<span>{rupees(item.amount)}{custom && "/hr"}</span></div>
          {custom ? <label>Hour cap <b>{hours}</b>
            <input aria-label="Hour cap" type="range" min="1" max="80" value={hours}
              aria-valuetext={hours + (hours === 1 ? " hour" : " hours") + ", " + total + " maximum"}
              onChange={event => setHours(event.target.valueAsNumber)} />
          </label> : <><div>Connect your domain<span>₹0</span></div><div>Up to {includedEffects} effects<span>₹0</span></div></>}
          <div className="estimate-total">{custom ? "Maximum" : "Build price"} <b>{total}</b></div>
          <p>{plans[item.id].note}</p>
          <i aria-hidden="true" />
        </div>;
      })}
    </div>
    <span role="status" className="sr-only">
      {plans[plan.id].key}, {plan.id === "custom" ? "maximum " + rupees(hours * plan.amount) : rupees(plan.amount)}
    </span>
  </div>;
}

const costLabels = ["First year domain", "First year hosting", "Domain renewal", "Hosting renewal"];

function PrintedEstimate({ guide, plan, hours, annual }: { guide: Guide; plan: Plan; hours: number; annual: string }) {
  const custom = plan.id === "custom";
  const line = guide.steps[servicePlans.indexOf(plan)];
  return <section className="budget-print">
    <h2><Ghost smile /> Ghostmade</h2>
    <h3>Website estimate</h3>
    <p>{plan.label} · {rupees(plan.amount)}{custom && " × " + hours + (hours === 1 ? " hour" : " hours")}</p>
    <strong>{custom ? "Maximum" : "Build price"} {rupees(plan.amount * (custom ? hours : 1))}</strong>
    <p>{custom ? "You pay for the time worked up to your agreed cap. We’ll confirm the scope and the limit with you before starting." : line[1]}</p>
    {annual && <p>{annual}</p>}
    <p>{effectPricing}</p>
    <p>{guide.steps[3][1]}</p>
    <p>Indicative estimate in INR. For a written quote, email {salesEmail}.</p>
  </section>;
}

export function Budget({ guide }: { guide: Guide }) {
  const [plan, setPlan] = useState<Plan>(servicePlans[0]);
  const [hours, setHours] = useState(5);
  const [costs, setCosts] = useState(() => costLabels.map(() => ""));
  const build = plan.amount * (plan.id === "custom" ? hours : 1);
  const firstYear = build + Number(costs[0]) + Number(costs[1]);
  const renewal = Number(costs[2]) + Number(costs[3]);
  const annual = costs.some(Boolean) ? "Your inputs · " + costLabels.map((label, i) => label + " " + rupees(Number(costs[i]))).join(", ") +
    ". Year one including build " + rupees(firstYear) + ". Annual renewal " + rupees(renewal) + ". Blank fields count as zero." : "";
  const { start, dialogs } = useProject(plan.id, {
    capHours: plan.id === "custom" ? hours : undefined,
    onCapChange: plan.id === "custom" ? setHours : undefined,
  });
  const action = <button type="button" className="estimate-action" aria-label={plan.action} data-preview="" onClick={() => start(plan.id)}>
    <span>{servicePlans.map(item => <span key={item.id} aria-hidden={item.id !== plan.id}>{item.action}</span>)}</span>
    <ArrowUpRight aria-hidden="true" />
  </button>;
  return <>
    <section className="budget-hero">
      <div className="budget-head">
        <div className="budget-label">Website cost calculator <i/> INR</div>
        <h1>Website<br/> <span>pricing<em>.</em>
          <svg viewBox="0 0 409 33" fill="none" aria-hidden="true">
            <path pathLength="1" stroke="currentColor" strokeLinecap="round" strokeWidth="7" d="M6 25C110 6 296-1 396 8Q233 11 144 27"/>
          </svg>
        </span></h1>
        <p>{guide.intro}</p>
      </div>
      <figure className="guide-art" id="estimate">
        <Estimate plan={plan} hours={hours} setPlan={setPlan} setHours={setHours} />
        <figcaption>{guide.tryIt}</figcaption>
      </figure>
      <div className="budget-tools">
        <div>{action}
          <button className="print-command" type="button" onClick={() => window.print()}>
            <Printer size={18} aria-hidden="true" /> Print / PDF
          </button>
        </div>
        <p>Domain registration and hosting are separate.</p>
        <a href="#annual-cost">Add annual costs <ArrowDown size={17} aria-hidden="true" /></a>
      </div>
    </section>

    <section className="ledger" id="plan">
      <div className="ledger-tag">Cost breakdown</div>
      <header>
        <h2>{guide.outline}</h2>
        <span className="ledger-stamp" aria-hidden="true">In rupees<br/>INR</span>
      </header>
      <div className="ledger-columns" aria-hidden="true"><span>Build</span><span>Included work</span><span>Rate</span></div>
      {servicePlans.map((item, i) => <article key={item.id} data-chosen={plan.id === item.id}>
        <h3><Link href={"/services/" + item.slug}>{item.label}<ArrowUpRight aria-hidden="true" size={18} /></Link></h3>
        <p>{guide.steps[i][1]}</p>
        <span>{rupees(item.amount)}{item.id === "custom" && <small> /hr</small>}</span>
      </article>)}
      <div className="ledger-fine">
        <div><h3><Check aria-hidden="true" /> Design effects</h3><p>{effectPricing}</p>
          <Link className="text-link" href="/#playground">Choose effects</Link>
        </div>
        <div><h3><Plus aria-hidden="true" /> {guide.steps[3][0]}</h3><p>{guide.steps[3][1]}</p></div>
      </div>
    </section>

    <section className="year-book" id="annual-cost">
      <div>
        <h2>What will the website cost each year?</h2>
        <p>Use your provider’s prices in whole rupees, including tax. Enter the full 12 months of hosting. Leave out any fees you’ve already paid. Blank fields count as ₹0.</p>
        <p>For example, a ₹999 build with a ₹700 domain and ₹1,800 hosting costs ₹3,499 in year one. If the domain renews at ₹1,000 and hosting stays the same, the next year costs ₹2,800. These sample fees illustrate the maths.</p>
      </div>
      <div className="year-sheet">
        <a href="#estimate">{plans[plan.id].key} {plan.id === "custom" ? "cap" : "build"} · {rupees(build)} · Change</a>
        <fieldset>
          <legend className="sr-only">Your domain and hosting prices in rupees</legend>
          {costLabels.map((label,i) => <label key={label}>{label}
            <span>₹<input type="text" inputMode="numeric" placeholder="0" value={costs[i]}
              onChange={e => {
                const value = e.target.value.replace(/[₹,\s]/g,"");
                if (/^\d{0,8}$/.test(value)) setCosts(previous => previous.map((cost,index) => index === i ? value : cost));
              }}/></span>
          </label>)}
        </fieldset>
        <div role="status">
          <p>Year one{plan.id === "custom" ? " at cap" : ""} <strong>{rupees(firstYear)}</strong></p>
          <p>Yearly renewal <strong>{rupees(renewal)}</strong></p>
        </div>
        <small>Includes only the selected build and the fees you enter. Ongoing edits are separate.</small>
      </div>
    </section>
    <section className="budget-notes">
      <h2>Before you pay</h2>
      {guide.questions.map(([q, a]) => <details key={q}>
        <summary>{q}<Plus aria-hidden="true" /></summary>
        <p>{a}</p>
      </details>)}
    </section>
    <aside className="budget-stub">
      <Scissors aria-hidden="true" />
      <div><h2>Keep this estimate.</h2>
        <p><a href="#estimate">Adjust your receipt</a> or <button type="button" onClick={() => window.print()}>print a copy</button> before you request a quote.</p>
      </div>
      {action}
    </aside>
    <PrintedEstimate guide={guide} plan={plan} hours={hours} annual={annual} />
    {dialogs}
  </>;
}
