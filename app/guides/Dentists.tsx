import { ArrowUpRight, Plus } from "lucide-react";
import { Preview } from "./GuideStudio";
import { Offer, type Edition } from "./Offer";
import { Spark } from "../studio/marks";
import { BrushPlan } from "./BrushPlan";
import "./dentists.css";

function Grin() {
  return <svg className="grin" viewBox="0 0 124 124" aria-hidden="true">
    <circle cx="62" cy="62" r="60" fill="#ffe45a"/>
    <g fill="#31166c"><ellipse cx="45" cy="40" rx="6" ry="14"/><ellipse cx="79" cy="40" rx="6" ry="14"/></g>
    <path d="M19 63 Q61 80 105 63 C99 117 25 117 19 63Z" stroke="#31166c" strokeWidth="5" strokeLinejoin="round" fill="white"/>
    <path d="M42 71v25m20-22v27m20-30v25" stroke="#31166c" strokeWidth="4"/>
  </svg>;
}

export function Dentists({ guide, example }: Edition) {
  return <>
    <section className="grin-cover">
      <div className="grin-head">
        <h1>Websites<br/> <span>for <Grin/><Spark/></span><br/> <em>dentists.</em></h1>
        <p>{guide.intro}</p>
        <div>
          <Preview>Get a free preview <ArrowUpRight aria-hidden="true" /></Preview>
          <a href="#plan">Try the brush</a>
        </div>
      </div>
      {example}
    </section>
    <section className="grin-tour" id="plan">
      <h2>One brush.<br/><span>Four stops.</span></h2>
      <p>Slide the brush or pick a stop to plan a patient’s first visit to your website.</p>
      <BrushPlan steps={guide.steps} />
    </section>
    <section className="grin-chat">
      <div className="grin-sign">
        <Grin/>
        <h2>Ask away<span>!</span></h2>
      </div>
      <div className="grin-bubbles">
        {guide.questions.map(([q,a]) => <article key={q}>
          <h3>{q}</h3><p>{a}</p>
        </article>)}
      </div>
    </section>
    <aside className="grin-finish">
      <Spark/><Spark/>
      <h2>Smile first.<br/><span>Pay later.</span></h2>
      <p>Preview your 1–4 page dental site for free. Pay ₹999 only if you approve it.</p>
      <Preview>Preview my website <ArrowUpRight aria-hidden="true" /></Preview>
      <details>
        <summary>What’s included in the price? <Plus aria-hidden="true" /></summary>
        <Offer />
      </details>
    </aside>
  </>;
}
