"use client";

import { effectPricing, includedEffects } from "@/lib/effects";
import { useRef, useState } from "react";
import { ArrowUpRight, Check, Plus, Globe, Eye, Sparkles, MessageCircle } from "lucide-react";
import { rupees, servicePlans, type StartBrief, type Example } from "./data";
import { salesEmail } from "@/lib/site";
import { Ghost, Logo, Rays, Spark } from "./marks";
import {RamPet} from "./RamPet";

const packages = [
  {
    blurb:"For portfolios, local businesses and menus that deserve better than a blurry PDF.",
    demo:"Try a bakery menu",
    points:["1–4 pages, designed for any screen", "Map, call and WhatsApp links", `Up to ${includedEffects} premium Playground effects`, "Pay only if you like the preview"],
  },
  {
    blurb:"A working website or a simple tool to manage one job, like bookings or stock.",
    demo:"Try a booking flow",
    points:["Front end, back end and database", "One workflow and a private login", "A dashboard to view and edit records"],
  },
  {
    blurb:"For bigger builds where people, permissions and different tools need to work together.",
    demo:"Try a spending cap",
    points:["Multi-step workflows and user roles", "Integrations and automation", "Estimate and budget cap agreed first"],
  },
];

function PlanDrawing({index}:{index:number}) {
  return <svg className="plan-drawing" viewBox="0 0 82 70" aria-hidden="true" stroke="currentColor" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    {index === 0 ? <g transform="rotate(-8 41 35)">
      <rect x="8" y="9" width="59" height="47" rx="7"/><path d="M8 21h59"/>
      <path d="M16 15h.1m6 0h.1m6 0h.1"/>
      <path d="m46 38 26 9-9 4 4 10-6 3-5-10-7 6Z" fill="#fff8e8"/>
      <path d="M21 32v4m11-4v4m-12 6q7 9 15 0"/>
    </g> : index===1 ? <g transform="rotate(6 41 35)">
      <rect x="8" y="8" width="59" height="48" rx="7"/>
      <path d="M8 20h59M16 14h.1m6 0h.1m6 0h.1M22 20v36m-7-28h.2m-.2 8h.2"/>
      <path d="M31 43V32m9 11V27m9 16v-7"/>
      <circle cx="61" cy="48" r="14" fill="#c9bdff" stroke="#191917"/><path d="m54 48 5 5 9-10" stroke="#191917"/>
    </g>:<g transform="rotate(-5 41 35)">
      <rect x="8" y="12" width="58" height="44" rx="7"/>
      <path d="m26 28-8 7 8 7m20-14 8 7-8 7M39 25l-6 20"/>
      <path d="M62 2c-2 12-3 15-14 17 11 2 12 5 14 17 2-12 3-15 14-17C65 17 64 14 62 2Z" stroke="#191917" fill="#ffce39"/>
    </g>}
  </svg>
}

export function Pricing({start,preview}:{start:StartBrief,preview:(id:Example)=>void}){
  return <section className="pricing wrap" id="pricing" aria-labelledby="prices-title">
    <div className="price-heading">
      <h2 id="prices-title" className="section-title">No scary pricing.</h2>
      <div className="shy-ghost" aria-hidden="true">
        <Ghost smile/><Rays/>
      </div>
    </div>
    <div className="price-cards">
      {packages.map(({blurb,points,demo},i)=>{
        const plan=servicePlans[i];
        return <article className={"offer "+plan.id} key={plan.id}>
          <div>
            <PlanDrawing index={i}/>
            <h3><a href={"/services/"+plan.slug}>{plan.label} <ArrowUpRight aria-hidden="true" size={20}/></a></h3>
            <div className="amount">{rupees(plan.amount)}{i===2 && <span> / hour</span>}</div>
            <p>{blurb} <button className="demo-link" onClick={()=>i===2?start("custom"):preview(i===0?"croissant":"ridge")}>{demo}</button></p>
          </div>
          <ul>{points.map(point=><li key={point}><Check size={18} aria-hidden="true" strokeWidth={2.8}/>{point}</li>)}</ul>
          <button className={"button "+(i===0?"dark":"outline")} onClick={()=>start(plan.id)}>
            {i===0 && <Eye size={21} aria-hidden="true"/>}{plan.action}
          </button>
        </article>;
      })}
    </div>
    <p className="domain-note effects-note"><Sparkles size={21} aria-hidden="true"/><span>{effectPricing}</span></p>
    <p className="domain-note"><Globe size={21} aria-hidden="true"/><span><strong>Already have a domain?</strong> We’ll connect it for free. New domains are priced separately.</span></p>
  </section>
}

const faq = [
  ["Is it ₹999 per page?", "₹999 covers the whole 1–4 page site. For example, a café might have Home, Menu, About and Visit. You supply your business details, photos and copy. We design and build the pages. Logins and databases are separate."],
  ["What if I don’t like my preview?", "For the ₹999 website, you see a private preview before paying anything. Like it? Pay ₹999 and we’ll get it ready to go live. Pass? You owe us ₹0. The preview stays unpublished. This offer is for the ₹999 website only."],
  ["Do I need a domain or hosting first?", "No. Start with a preview. If you already own a domain, we’ll connect it at no extra charge. If you need a new one, registration and renewals are paid separately to the registrar. We’ll talk through hosting and any recurring costs before you commit."],
  ["What fits inside the ₹4,999 build?", "Think of one job. Customers request appointments, and you accept or decline them from a dashboard. Or you track products and update stock. If you need both, plus staff permissions, billing or integrations, we’ll estimate it as a custom system."],
  ["How do you keep hourly work in budget?", "We agree on the scope, estimated hours and a limit before starting. For example, a five-hour cap at ₹1,200 an hour means at most ₹6,000 for that work. If more time is needed, we pause and ask you first."],
  ["Can I get an effect from the playground?", "Yes. Try one, tap “Add to brief” and we’ll see exactly what caught your eye. " + effectPricing],
  ["Who am I talking to?", "An independent web creator working under the name Ghostmade. We keep our name off the marquee so yours can go on it. You’ll work directly with the person building your site."],
];

export function FAQ({start}:{start:StartBrief}) {
  const [open,setOpen]=useState<number | null>(null);
  return <section id="faq" aria-labelledby="faq-title" className="faq wrap">
    <div>
      <h2 className="section-title" id="faq-title">Good<br className="wide-break"/> questions<span>.</span></h2>
      <button className="text-link" onClick={()=>start()}>Ask a different one</button>
    </div>
    <div className="questions">
      {faq.map(([q,a],i)=><article key={q} className={open===i?"expanded":""}>
        <h3><button aria-expanded={open===i} aria-controls={"reply-"+i} onClick={()=>setOpen(open===i?null:i)}>
          {q}<Plus aria-hidden="true" size={24}/>
        </button></h3>
        <div id={"reply-"+i} className="answer" aria-hidden={open!==i}>
          <div><p>{a}</p></div>
        </div>
      </article>)}
    </div>
  </section>
}

export function Footer({start,privacy}:{start:StartBrief,privacy:()=>void}) {
  const figure = useRef<HTMLDivElement>(null);
  return <footer id="contact" className="footer" onPointerMove={e=>{
    if(!figure.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = figure.current.getBoundingClientRect();
    const x=e.clientX-(r.x+r.width*.5), y=e.clientY-(r.y+r.height*.5);
    const k=Math.max(80,Math.hypot(x,y));
    figure.current.style.setProperty("--x",(x/k*20)+"%");
    figure.current.style.setProperty("--y",(y/k*18)+"%");
  }}>
    <div className="wrap">
      <div className="footer-cta">
        <div>
          <h2 className="section-title">Got an idea?</h2>
          <p>Tell us the messy version. We speak messy.</p>
          <div className="footer-actions">
            <button className="button dark" onClick={()=>start()}>Start a project <MessageCircle size={21} aria-hidden="true"/></button>
            <a className="text-link" href={"mailto:"+salesEmail}>{salesEmail}</a>
          </div>
        </div>
        <div className="footer-art" aria-hidden="true" ref={figure}>
          <Spark className="footer-spark"/><Spark className="footer-spark2"/>
          <div className="big-ghost"><div className="big-eyes"><i/><i/></div></div>
        </div>
      </div>
      <div className="footer-bar">
        <Logo/>
        <span>Independent web design & development.</span>
        <RamPet/>
        <button onClick={privacy}>Privacy</button>
        <a href="#top">Back to top</a>
      </div>
    </div>
  </footer>
}
