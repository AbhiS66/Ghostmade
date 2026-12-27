import Link from "next/link";
import Image from "next/image";
import { ArrowDown, ArrowUpRight, Utensils, Plus } from "lucide-react";
import { Preview } from "./GuideStudio";
import { Offer, type Edition } from "./Offer";
import { Ticket } from "./Ticket";
import "./restaurants.css";

const courses = ["On arrival", "The menu", "Ordering", "Directions"];

export function Restaurants({ guide, example }: Edition) {
  return <>
    <section className="trattoria">
      <div className="trattoria-paper">
        <div className="trattoria-mark"><i/><Utensils aria-hidden="true"/><i/></div>
        <h1>Websites for <em>restaurants</em></h1>
        <p>{guide.intro}</p>
        <Preview>Get a free preview <ArrowUpRight size={21} aria-hidden="true" /></Preview>
        <small>1–4 pages · ₹999 when you approve</small>
      </div>
      {example}
      <Image src="/guides/tomatoes.webp" width={540} height={540} alt="" unoptimized className="vine" />
    </section>
    <section className="pass" id="plan">
      <div className="pass-note">
        <span>From the kitchen</span>
        <h2>One order,<br/><em>to go.</em></h2>
        <p>Try a pickup request. Your guests choose a dish and time, then send the details on WhatsApp. Your kitchen confirms the order.</p>
        <Link href="/whatsapp-link-generator">Make a WhatsApp pickup link <ArrowUpRight size={17} aria-hidden="true" /></Link><br/>
        <a href="#courses">See the full site plan <ArrowDown size={17} aria-hidden="true" /></a>
      </div>
      <Ticket />
    </section>
    <section className="courses" id="courses">
      <header><span>Four courses</span><h2>{guide.outline}</h2></header>
      <ol>
        {guide.steps.map(([name,text],i) => <li key={name}>
          <h3><span>{courses[i]}</span><i/>0{i+1}</h3><p>{text}</p>
        </li>)}
      </ol>
      <div className="table-talk">
        <h3>Table talk</h3>
        {guide.questions.map(([q,a]) => <details key={q}>
          <summary>{q}<Plus aria-hidden="true"/></summary><p>{a}</p>
        </details>)}
        <details><summary>What’s in the ₹999 price?<Plus aria-hidden="true"/></summary><Offer /></details>
      </div>
    </section>
    <aside className="last-call">
      <picture>
        <source media="(max-width: 560px)" type="image/avif" srcSet="/guides/pasta-sm.avif" />
        <Image src="/guides/pasta.webp" width={840} height={840} alt="" unoptimized />
      </picture>
      <div><h2>Send us<br/>your menu.</h2>
        <p>Start with a few favourites, your hours and a location.</p>
        <Preview>Preview my site <ArrowUpRight aria-hidden="true" /></Preview>
      </div>
    </aside>
  </>;
}
