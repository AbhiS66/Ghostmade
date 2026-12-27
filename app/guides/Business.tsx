import { ArrowDown, ArrowUpRight, Plus } from "lucide-react";
import { Preview } from "./GuideStudio";
import { Offer, type Edition } from "./Offer";
import { Street } from "./Street";
import "./business.css";

function Flower() {
  return <svg viewBox="0 0 64 64" fill="currentColor" className="market-flower" aria-hidden="true">
    {Array.from({ length: 8 }, (_, i) => <ellipse key={i} cx="32" cy="15" rx="10" ry="15" transform={"rotate(" + i * 45 + " 32 32)"} />)}
    <circle cx="32" cy="32" r="10" fill="#ffce3d"/>
  </svg>;
}

export function Business({ guide, example }: Edition) {
  return <>
    <section className="market">
      <div className="market-awning" aria-hidden="true" />
      <div className="market-title">
        <h1>Small business<br/> <em>websites</em><Flower /></h1>
      </div>
      <div className="market-window">
        <div className="market-copy">
          <span className="market-sign">Open online</span>
          <p>{guide.intro}</p>
          <Preview>Get a free preview <ArrowUpRight aria-hidden="true"/></Preview>
          <small>₹999 for 1–4 pages. Pay on approval.</small>
          <a href="#plan">Explore the neighbourhood <ArrowDown aria-hidden="true" size={18} /></a>
        </div>
        {example}
      </div>
    </section>
    <section className="market-map" id="plan">
      <h2>Find your shop.</h2>
      <p>Pick a storefront to see which pages would work for a business like yours.</p>
      <Street steps={guide.steps}/>
    </section>
    <section className="market-notice">
      <h2><Flower/> The noticeboard <Flower/></h2>
      <div>
        {guide.questions.map(([q,a]) => <article key={q}><h3>{q}</h3><p>{a}</p></article>)}
      </div>
    </section>
    <aside className="market-counter">
      <div><h2>Let’s open up.</h2>
        <details><summary>What’s in the ₹999 website?<Plus aria-hidden="true" /></summary><Offer /></details>
      </div>
      <Preview>Plan my website <ArrowUpRight aria-hidden="true" /></Preview>
    </aside>
  </>;
}
