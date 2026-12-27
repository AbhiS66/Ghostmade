import { ArrowDownRight, ArrowUpRight, Plus } from "lucide-react";
import { Preview } from "./GuideStudio";
import { Offer, type Edition } from "./Offer";
import { ContactSheet } from "./ContactSheet";
import { Spark } from "../studio/marks";
import "./salons.css";

export function Salons({ guide, example }: Edition) {
  return <>
    <section className="couture">
      <div className="couture-cover">
        <span className="folio">The beauty issue <i/> Vol. 01</span>
        <h1>Salon <em>websites</em></h1>
        <p>{guide.intro}</p>
        <div>
          <Preview>Free preview <ArrowUpRight aria-hidden="true" /></Preview>
          <span>1–4 pages<br/>₹999 on approval</span>
        </div>
      </div>
      {example}
      <a href="#plan" className="folio">Inside the lookbook <ArrowDownRight aria-hidden="true" size={18}/></a>
    </section>

    <section id="plan" className="beauty-spread">
      <picture>
        <source media="(max-width: 46rem)" srcSet="/guides/couture-sm.webp" />
        <img src="/guides/couture.webp" alt="A stylist with a ruby comb shaping a glossy finger wave" width="1664" height="936" loading="lazy" />
      </picture>
      <div>
        <span className="folio">01 <i/> The portfolio</span>
        <h2>Behind<br/> <em>the look.</em></h2>
        <p>{guide.steps[0][1]}</p>
      </div>
    </section>

    <section className="salon-feature">
      <div className="salon-edit">
        <span className="folio">02 <i/> The appointment</span>
        <h2>From a saved photo<br/> <em>to a salon chair.</em></h2>
        <div className="stylist-notes">
          {guide.steps.slice(1).map(([title,text]) => <article key={title}>
            <h3>{title}</h3><p>{text}</p>
          </article>)}
        </div>
      </div>
      <ContactSheet/>
    </section>
    <section className="salon-interview">
      <span className="folio">03 <i/> In conversation</span>
      <h2>Salon <em>notes.</em><Spark /></h2>
      <div>
        {guide.questions.map(([q,a]) => <article key={q}><h3>{q}</h3><p>{a}</p></article>)}
      </div>
    </section>
    <aside className="salon-signature">
      <details>
        <summary>What’s included for ₹999? <Plus aria-hidden="true" /></summary><Offer />
      </details>
      <Preview>Create my <em>lookbook</em> <ArrowUpRight aria-hidden="true" /></Preview>
    </aside>
  </>;
}
