"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import type { Guide } from "./content";
import { Spark } from "../studio/marks";

const stops = ["Clinic", "Treatments", "Team", "Enquiry"];

export function BrushPlan({ steps }: Pick<Guide, "steps">) {
  const [amount, move] = useState(0);
  const active = Math.round(amount / 100);
  const end = (steps.length - 1) * 100;
  return <div className="brush-demo">
    <div className="brush-sweep" data-reverse={amount > end / 2} style={{ "--clean": amount / end * 100 + "%" } as CSSProperties}>
      <div className="brush-line">
        <div className="brush-head">
          <Image src="/guides/brush.webp" width={980} height={327} alt="" unoptimized draggable={false} />
          <Spark/><Spark/><Spark/>
        </div>
      </div>
      <input type="range" min="0" max={end} value={amount} aria-label="Brush across the patient journey"
        aria-valuetext={stops[active] + " · " + (active + 1) + " of " + steps.length}
        onChange={event => move(event.target.valueAsNumber)}
        onKeyDown={event => {
          if (!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(event.key)) return;
          event.preventDefault();
          const direction = event.key === "ArrowRight" || event.key === "ArrowUp" ? 1 : -1;
          move(Math.min(end, Math.max(0, (active + direction) * 100)));
        }} />
    </div>
    <div className="brush-stops" role="group" aria-label="Website sections">
      {stops.map((name,i) => <button key={name} type="button" aria-pressed={i === active}
        aria-controls="brush-answer" onClick={() => move(i * 100)}>{name}</button>)}
    </div>
    <div className="brush-answer" id="brush-answer" aria-live="polite" aria-atomic="true">
      {steps.map(([name,text],i) => <article key={name} aria-hidden={active !== i}>
        <span aria-hidden="true">0{i + 1}</span><div><h3>{name}</h3><p>{text}</p></div>
      </article>)}
    </div>
  </div>;
}
