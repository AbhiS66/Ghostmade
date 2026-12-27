import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "../studio/marks";
import { ThemeSwitch } from "../studio/Hero";
import { JsonLd, pageMetadata, toolGraph } from "../seo";
import { planner } from "../search";
import { directory } from "../guides/directory";
import { Planner } from "./Planner";
import "./planner.css";

export const metadata = pageMetadata(planner);

function Plane() {
  return <svg viewBox="0 0 344 175" className="plan-flight" aria-hidden="true" fill="none">
    <path pathLength="1" d="M2 154C172 218 169 25 76 78C-9 140 202 194 260 38" stroke="currentColor" strokeWidth="2.5" strokeDasharray=".013 .012" strokeLinecap="round"/>
    <g stroke="#0b357f" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M174 36 334 5 260 144 235 82Z" fill="#fffdf0"/>
      <path d="M235 82 203 111 212 64 334 5Z" fill="#94b9ff"/>
      <path d="M235 82 203 111 223 76 334 5Z" fill="#2251b3"/>
      <path d="M223 76 334 5 235 82 260 144Z" fill="#d9e6fa"/>
    </g>
  </svg>;
}

export default function BriefTemplate() {
  return <div className="blueprint">
    <JsonLd graph={toolGraph(planner, "Website brief template")} />
    <a className="skip" href="#worksheet">Skip to the brief builder</a>
    <header>
      <Logo href="/" />
      <Link href="/affordable-website-design">Cost calculator</Link>
      <ThemeSwitch />
    </header>
    <main>
      <section className="draft-title">
        <span>Free project planner</span>
        <h1>Website brief<br/> <em>template.</em></h1>
        <Plane />
        <p>Start with a filled-in example. Make it your own, then print it or download an editable text file for any designer. No sign-up required.</p>
      </section>
      <div id="worksheet">
        <Planner />
      </div>
      <section className="draft-key">
        <h2>What belongs in a website brief?</h2>
        <div>
          <h3>One measurable action</h3>
          <p>“Get more enquiries” leaves a designer guessing. “A guest can send a pickup request from our menu” tells them which button, message and destination to test.</p>
          <h3>A page list with a job for each page</h3>
          <p>Start with the question a visitor asks. A restaurant’s menu answers what’s available. Its visit page answers where to park. Combine pages when both questions fit comfortably on one screen.</p>
          <h3>Who does what after the click</h3>
          <p>A <Link href="/whatsapp-link-generator">WhatsApp link</Link> can open a conversation. A <Link href="/services/website-dashboard">booking dashboard</Link> can store the request and let staff approve it. Describe what needs to be saved, who can see it and who confirms it.</p>
          <h3>Materials, budget and a launch check</h3>
          <p>List the photos and copy you have, what’s missing and who signs off. Use the <Link href="/affordable-website-design">website cost calculator</Link> to check the build price and allow for renewals.</p>
        </div>
      </section>
    </main>
    <footer>
      <h2>See a website example</h2>
      <nav aria-label="Industry examples">
        {directory.filter(item => item.id !== "budget").map(item =>
          <Link key={item.id} href={"/" + item.slug} prefetch={false}>{item.label} <ArrowUpRight size={18} aria-hidden="true" /></Link>)}
      </nav>
    </footer>
  </div>;
}
