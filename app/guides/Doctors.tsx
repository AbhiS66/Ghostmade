import { ArrowDown, ArrowUpRight, Plus } from "lucide-react";
import { Preview } from "./GuideStudio";
import { Offer, type Edition } from "./Offer";
import { PracticeNotes } from "./PracticeNotes";
import "./doctors.css";

function Pulse() {
  return <svg className="practice-pulse" viewBox="0 0 325 64" fill="none" aria-hidden="true">
    <path d="M0 35H50q6 0 9-6l6-9 9 15h15l9-30 13 55 9-25h26q12-21 27 0h150" pathLength="1"/>
    <circle cx="317" cy="35" r="4"/>
  </svg>;
}

export function Doctors({ guide, example }: Edition) {
  return <>
    <section className="practice-cover">
      <div className="practice-intro">
        <div className="practice-seal">
          <svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true"><path d="M17 3h14v14h14v14H31v14H17V31H3V17h14Z"/></svg>
          Clinic &amp; practice design
        </div>
        <h1>Websites for <span>doctors.</span></h1>
        <Pulse />
        <p>{guide.intro}</p>
      </div>
      {example}
      <div className="practice-invite">
        <Preview>Request a free preview <ArrowUpRight aria-hidden="true" /></Preview>
        <span>₹999 for 1–4 pages<br/>Pay on approval</span>
      </div>
    </section>

    <section id="plan" className="practice-chart">
      <header>
        <div className="practice-seal">Practice checklist <ArrowDown size={18} aria-hidden="true" /></div>
        <h2>Ready for <em>Monday?</em></h2>
        <p>Picture a patient looking for your morning clinic. Tick off the details you already have and save the list to share with reception.</p>
      </header>
      <PracticeNotes steps={guide.steps} />
    </section>

    <section className="practice-interview">
      <h2>At the <em>front desk.</em></h2>
      {guide.questions.map(([q,a], i) => <article key={q}>
        <span aria-hidden="true">Q.0{i+1}</span>
        <h3>{q}</h3><p>{a}</p>
      </article>)}
    </section>
    <aside className="practice-referral">
      <div>
        <h2>Your practice,<br/><em>in one place.</em></h2>
        <details><summary>What’s included for ₹999? <Plus aria-hidden="true" /></summary><Offer /></details>
      </div>
      <Preview>Plan my clinic website <ArrowUpRight aria-hidden="true" /></Preview>
    </aside>
  </>;
}
