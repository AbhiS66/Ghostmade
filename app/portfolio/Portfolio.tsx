"use client";

import { useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowUpRight, ArrowUp } from "lucide-react";
import { Header } from "../studio/Hero";
import { Spark } from "../studio/marks";
import { useProject } from "../studio/useProject";
import { projects, projectUrl } from "./projects";
import { Viewer } from "./Viewer";

export function Portfolio() {
  const [selected, setSelected] = useState(0);
  const choices = useRef<(HTMLButtonElement | null)[]>([]);
  const { start, extras, dialogs } = useProject();
  const project = projects[selected];
  function step(offset: number) {
    setSelected(current => (current + offset + projects.length) % projects.length);
  }

  return <>
    <a className="skip" href="#portfolio">Skip to client work</a>
    <Header start={start} saved={extras.length} portfolio />
    <main id="portfolio">
    <div className="portfolio" style={{ "--project": project.colour } as CSSProperties}>
      <h1>Client <span>work<span>.</span>
        <svg aria-hidden="true" viewBox="0 0 272 27" fill="none">
          <path d="M5 22Q100 -2 265 9Q189 7 114 21" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span></h1>
      <div className="project-index">
        <div role="group" aria-label="Choose a client website" className="project-choices"
          onKeyDown={event => {
            const delta = ["ArrowRight","ArrowDown"].includes(event.key) ? 1 :
              ["ArrowLeft","ArrowUp"].includes(event.key) ? -1 : 0;
            if (!delta) return;
            event.preventDefault();
            const i = choices.current.indexOf(document.activeElement as HTMLButtonElement);
            const next = (i + delta + projects.length) % projects.length;
            setSelected(next);
            choices.current[next]?.focus({preventScroll:true});
          }}>
          {projects.map((item, i) => <div className="project-choice" key={item.slug}>
            <button aria-pressed={selected === i} aria-controls="client-screen"
              ref={el => { choices.current[i] = el }} onClick={() => setSelected(i)}>
              <span className="project-light" aria-hidden="true" />
              {item.name}
            </button>
            <a href={projectUrl(item)} target="_blank" rel="noopener noreferrer"
              aria-label={"Visit " + item.name + " in a new tab"} title={"Visit " + item.domain}>
              <ArrowUpRight aria-hidden="true" />
            </a>
          </div>)}
        </div>
        <div className="project-detail" aria-live="polite" aria-atomic="true">
          <div key={project.slug}>
            <p>{project.description}</p>
            <a className="text-link" href={projectUrl(project)} target="_blank" rel="noopener noreferrer">
              {project.domain}<ArrowUpRight aria-hidden="true" size={19}/>
            </a>
          </div>
        </div>
      </div>
      <div className="project-station">
        <Spark className="station-flare" />
        <Spark className="station-glint" />
        <Viewer project={project} step={step} />
      </div>
    </div>
    <section className="project-notes" aria-labelledby="case-title">
      <header>
        <h2 className="section-title" id="case-title">Three clinics.<br/>Three first questions<span>.</span></h2>
        <p>Explore three <Link href="/website-design-mumbai">Mumbai website design projects</Link>. Each practice wanted to answer a different question before a patient picked up the phone.</p>
      </header>
      {projects.map((item, i) => <article key={item.slug} id={item.slug} style={{ "--project": item.colour } as CSSProperties}>
        <div>
          <h3>{item.name}</h3>
          <a href={projectUrl(item)} target="_blank" rel="noopener noreferrer">{item.domain}<ArrowUpRight size={16} aria-hidden="true"/></a>
        </div>
        <div><h4>{item.question}</h4><p>{item.decision}</p></div>
        <a href="#portfolio" aria-label={"Preview " + item.name} onClick={() => {
          setSelected(i);
          choices.current[i]?.focus({ preventScroll: true });
        }}>Preview <ArrowUp aria-hidden="true" size={18}/></a>
      </article>)}
      <footer>
        <Link href="/website-for-physiotherapists">Plan a physiotherapy website <ArrowUpRight aria-hidden="true"/></Link>
        <Link href="/website-brief-template">Create a website brief <ArrowUpRight aria-hidden="true"/></Link>
      </footer>
    </section>
    </main>
    {dialogs}
  </>;
}
