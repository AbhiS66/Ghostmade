import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { salesEmail } from "@/lib/site";
import { projects } from "../portfolio/projects";
import { mumbai } from "../search";
import { JsonLd, mumbaiGraph, pageMetadata } from "../seo";
import { Logo } from "../studio/marks";
import { ThemeSwitch } from "../studio/Hero";
import { Local } from "./Local";
import { Ticket } from "./Ticket";
import "./local.css";

export const metadata = pageMetadata(mumbai);

const lessons = {
  "my-rehab-physio": ["Three branches", "Powai, Vile Parle West and Chandivali are three different journeys. My Rehab Physio puts the neighbourhood names together so someone can recognise their branch before looking up a street address.", "For a shop with two outlets, put a map and a number inside each location entry. A single floating phone icon can leave someone guessing which outlet will answer."],
  physionow: ["Two ways in", "PhysioNOW serves Powai and Fort. A returning visitor can call immediately. Someone comparing options can explore areas of care first and check where to visit.", "A salon can use the same principle. Give regulars a booking link and let first-time visitors compare services, prices and chair time before choosing a slot."],
  adapt: ["The team travels", "Adapt Physiotherapy puts home visits in the opening headline. A visitor can ask about a consultation or explore the services the team brings to the home.", "For a repair service, list the areas you actually visit. Put an “Ask about my area” link beside that list and let visitors start with their locality, before sharing an address."],
};

export default function Mumbai() {
  return <div className="local-page">
    <JsonLd graph={mumbaiGraph()}/>
    <a href="#main" className="skip">Skip to content</a>
    <header><Logo href="/"/><Link href="/portfolio">Portfolio</Link><ThemeSwitch/></header>
    <main id="main">
      <section className="local-poster">
        <div>
          <span>Small business websites</span>
          <h1>Website design<br/> in <em>Mumbai.</em></h1>
          <p>Make the trip easier, whether it’s across the city or around the corner. Ghostmade builds custom websites with branch maps, directions and WhatsApp enquiries.</p>
          <a href="#quote" className="button">Plan my site <ArrowDownRight aria-hidden="true" size={20}/></a>
          <small>₹999 for 1–4 pages · Free private preview</small>
        </div>
        <Local/>
      </section>
      <section className="local-stops">
        <h2>Three Mumbai websites.<br/> Three ways to get there.</h2>
        <p>We designed these sites for local physiotherapy practices. Compare the phone layouts and borrow a decision for your own business.</p>
        <div className="local-grid">
          {projects.map(project => {
            const [title, observation, idea] = lessons[project.slug];
            return <article key={project.slug}>
              <Link href={"/portfolio#" + project.slug} aria-label={"Read about " + project.name}>
                <Image unoptimized src={"/portfolio/" + project.slug + "-phone.webp"} width={406} height={855}
                  alt={project.name + " mobile homepage"} loading="lazy" />
              </Link>
              <h3>{title}</h3>
              <p>{observation}</p>
              <p>{idea}</p>
              <Link href={"/portfolio#" + project.slug}>{project.name}<ArrowUpRight aria-hidden="true" size={18}/></Link>
            </article>;
          })}
        </div>
        <Link href="/website-for-physiotherapists">See the physiotherapy website guide <ArrowUpRight aria-hidden="true" size={18}/></Link>
      </section>
      <section id="quote" className="local-quote">
        <Ticket/>
        <p>The ₹999 website includes your text, photos and contact links. Pay only if you approve the preview. The <Link href="/services/website-dashboard">₹4,999 dashboard</Link> includes one workflow and is quoted before work starts. Domain registration and hosting are separate. <Link href="/affordable-website-design#annual-cost">Estimate annual costs</Link>.</p>
      </section>
      <section className="local-pack">
        <h2>What to send your web designer</h2>
        <div>
          <h3>A useful wayfinding detail</h3>
          <p>“Powai” gets a customer to the neighbourhood. A photo of the entrance, the gate name and the floor get them through the door. Check the map pin from a phone outside the building.</p>
          <h3>The question you hear on the phone</h3>
          <p>If it’s “Do you deliver to Chandivali?”, include the delivery area, cutoff and who confirms the fee. <Link href="/whatsapp-link-generator">Make a WhatsApp link</Link> that starts the right question.</p>
          <h3>What changes during the week</h3>
          <p>List branch-specific hours, weekly closures and which number takes bookings. If you need English, Hindi or Marathi copy, tell us which pages and which translations you have so we can confirm the scope.</p>
          <Link href="/website-brief-template#business">Fill in a free website brief <ArrowUpRight size={19} aria-hidden="true"/></Link>
        </div>
      </section>
    </main>
    <footer><Link href="/website-for-small-businesses">Small business website examples</Link>
      <Link href="/services/website-design">What ₹999 includes</Link><a href={"mailto:" + salesEmail}>{salesEmail}</a></footer>
  </div>;
}
