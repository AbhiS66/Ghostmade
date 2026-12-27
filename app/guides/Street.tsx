"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Preview } from "./GuideStudio";
import type { Guide } from "./content";

const shops = [
  { name: "Bakery", goal: "Get more visits", pages: ["Home", "Products", "Visit"] },
  { name: "Repairs", goal: "Arrange a home visit", pages: ["Services", "Areas covered", "Request a visit"] },
  { name: "Photographer", goal: "Receive quote requests", pages: ["Work", "Packages", "About", "Enquire"] },
  { name: "Boutique", goal: "Support social sales", pages: ["Ordering & delivery"] },
];

export function Street({ steps }: Pick<Guide, "steps">) {
  const [active, choose] = useState(0);
  return <div className="street">
    <div className="street-shops" role="group" aria-label="Choose a local business">
      <picture>
        <source srcSet="/guides/high-street-sm.webp" media="(max-width: 43rem)" />
        <img alt="" width="1752" height="584" src="/guides/high-street.webp" loading="lazy" />
      </picture>
      {shops.map(({name}, i) => <button type="button" key={name} aria-pressed={active === i}
        aria-controls="store-plan" onClick={() => choose(i)}>
        <span aria-hidden="true">{i + 1}</span><b>{name}</b>
      </button>)}
    </div>
    <div className="street-plans" id="store-plan" aria-live="polite" aria-atomic="true">
      {steps.map(([title,text],i) => {
        const { pages, goal } = shops[i];
        return <article key={title} aria-hidden={active !== i}>
          <div><h3>{title}</h3><p>{text}</p></div>
          <div>
            <strong>{goal}</strong>
            <ul>{pages.map(name => <li key={name}>{name}</li>)}</ul>
            <Preview note={"My priority is to " + goal.toLowerCase() + ". Suggested pages — " + pages.join(", ") + ". "}>
              Use this plan <ArrowUpRight size={18} aria-hidden="true"/>
            </Preview>
          </div>
        </article>;
      })}
    </div>
  </div>;
}
