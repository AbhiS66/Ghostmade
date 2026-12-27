import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Plus } from "lucide-react";
import { Preview } from "./GuideStudio";
import { Offer, type Edition } from "./Offer";
import { Clinics } from "./Clinics";
import "./physio.css";

function Lanes() {
  return <svg className="track-lanes" viewBox="0 0 1600 900" preserveAspectRatio="none" fill="none" aria-hidden="true">
    {Array.from({ length: 12 }, (_, i) =>
      <path key={i} d={`M -90 ${845 + i * 19} Q ${549 + i * 19} ${885 + i * 12} ${825 + i * 19} 448 T 1780 ${119 + i * 11}`} />)}
    <path className="track-streak" pathLength="1" d="M-90 883 Q587 909 863 448T1780 141" />
  </svg>;
}

export function Physio({ guide, example }: Edition) {
  return <>
    <section className="track-start">
      <Lanes />
      <div className="track-title">
        <span className="track-mark"><i/> Physiotherapy website design</span>
        <h1>Physio <em>websites</em></h1>
        <p>{guide.intro}</p>
        <div>
          <Preview className="track-start-button">Get a free preview <ArrowUpRight aria-hidden="true"/></Preview>
          <a href="#clinics">Live sites <ArrowDownRight aria-hidden="true" /></a>
        </div>
        <small>₹999 for 1–4 pages · Pay on approval</small>
      </div>
      {example}
    </section>

    <section className="track-clients" id="clinics">
      <header>
        <h2>Live in Mumbai<span>.</span></h2>
        <Link href="/portfolio">Full portfolio <ArrowUpRight aria-hidden="true" /></Link>
      </header>
      <p>Explore three clinic sites or see how we <Link href="/website-design-mumbai" style={{ textDecoration: "underline", textUnderlineOffset: ".2em" }}>design websites for Mumbai businesses</Link>.</p>
      <Clinics />
    </section>

    <section className="track-plan" id="plan">
      <span className="track-mark"><i/> Your site plan</span>
      <h2>From first click<br/> to first visit.</h2>
      <ol>
        {guide.steps.map(([name, text], i) => <li key={name}>
          <span aria-hidden="true">0{i + 1}</span>
          <h3>{name}</h3><p>{text}</p>
        </li>)}
      </ol>
    </section>

    <section className="track-finish">
      <div className="track-bib">
        <span className="track-mark"><i/> Physiotherapy</span>
        <strong>₹999</strong>
        <p>See your clinic site before you pay.</p>
        <Preview className="track-start-button">Start my preview <ArrowUpRight aria-hidden="true" /></Preview>
      </div>
      <div>
        <h2>Clinic Q&amp;A</h2>
        {guide.questions.map(([q,a]) => <details key={q}>
          <summary>{q}<Plus aria-hidden="true"/></summary><p>{a}</p>
        </details>)}
        <details><summary>What does the build include?<Plus aria-hidden="true"/></summary><Offer /></details>
      </div>
    </section>
  </>;
}
