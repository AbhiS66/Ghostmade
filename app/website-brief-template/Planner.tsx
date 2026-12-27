"use client";

import { useState, useSyncExternalStore } from "react";
import { ArrowUpRight, Check, Download, Printer, Sparkles } from "lucide-react";
import { rupees, servicePlans } from "../studio/data";
import { useProject } from "../studio/useProject";
import { launchCheck, presets } from "./presets";

const packages = [
  "Public pages with links for calls, maps or WhatsApp",
  "Website and a private dashboard for one workflow",
  "Several workflows, roles or integrations",
];

function subscribe(change: () => void) {
  window.addEventListener("hashchange", change);
  return () => window.removeEventListener("hashchange", change);
}

// Only the preset is addressable. Free text stays in memory until the visitor chooses to send it.
function currentPreset() {
  return presets.find(preset => "#" + preset.id === window.location.hash) ?? presets[0];
}

type Draft = { goal?: string; omitted?: string[] };

export function Planner() {
  const preset = useSyncExternalStore(subscribe, currentPreset, () => presets[0]);
  const [business, setBusiness] = useState("");
  const [details, setDetails] = useState("");
  const [drafts, update] = useState<Record<string, Draft>>({});
  const [choice, setChoice] = useState(0);
  const draft = drafts[preset.id] ?? {};
  const goal = draft.goal ?? preset.goal;
  const omitted = draft.omitted ?? [];
  const pages = preset.pages.filter(([name]) => !omitted.includes(name));
  const plan = servicePlans[choice];
  const rate = rupees(plan.amount) + (plan.id === "custom" ? " per hour, with an agreed cap" : " build price");
  const title = business.trim() || preset.label;
  const notes = details.trim();
  const project = [
    "Website brief — " + title,
    goal.trim() || preset.goal,
    pages.map(([page, text], index) => (index + 1) + ". " + page + " — " + text).join("\n"),
    packages[choice],
    notes,
  ].filter(Boolean).join("\n\n");
  const file = [project, "Materials to gather", preset.collect, "Before launch", launchCheck].join("\n\n");
  const { start, dialogs } = useProject(plan.id, { project });

  function edit(changes: Draft) {
    update(previous => ({ ...previous, [preset.id]: { ...previous[preset.id], ...changes } }));
  }
  function toggle(page: string) {
    edit({ omitted: omitted.includes(page) ? omitted.filter(p => p !== page) : [...omitted, page] });
  }

  return <>
    <div className="drawing-board">
      <section className="worksheet" aria-labelledby="sheet-label">
        <h2 id="sheet-label">Choose a starting point</h2>
        <nav aria-label="Brief examples">
          {presets.map(({ id, label }) => <a id={id} href={"#" + id} key={id}
            aria-current={preset.id === id ? "true" : undefined}>{label}</a>)}
        </nav>
        <label>Business name and area <small>Optional</small>
          <input maxLength={80} value={business} onChange={e => setBusiness(e.target.value)} placeholder="e.g. Elm Studio, Mumbai" />
        </label>
        <label>What should visitors do?
          <textarea rows={3} maxLength={240} value={goal} onChange={e => edit({ goal: e.target.value })} placeholder={preset.goal} />
        </label>
        <fieldset className="blueprint-pages">
          <legend>Which pages do you need?</legend>
          {preset.pages.map(([page], i) => <label key={page}>
            <input type="checkbox" checked={!omitted.includes(page)} disabled={i === 0} onChange={() => toggle(page)} />
            {page}{!i && <small>Base page</small>}
          </label>)}
        </fieldset>
        <fieldset className="blueprint-scope">
          <legend>How should it work?</legend>
          {packages.map((scope, i) => <label key={scope}>
            <input type="radio" name="scope" checked={choice === i} onChange={() => setChoice(i)} />{scope}
          </label>)}
        </fieldset>
        <label>Anything else? <small>Optional</small>
          <textarea rows={3} maxLength={500} value={details} onChange={e => setDetails(e.target.value)}
            placeholder="What’s ready, design preferences, a target date or a budget…" />
        </label>
        <p>Keep passwords, private records and personal customer details out of the brief.</p>
      </section>

      <div className="paper-dock">
        <section className="project-letter">
          <div className="blueprint-number">Website design brief <span>01 / 01</span></div>
          <h2>{title}</h2>
          <p>{goal.trim() || preset.goal}</p>
          <h3>Page plan</h3>
          <ol>{pages.map(([name, text]) => <li key={name}><b>{name}.</b> {text}</li>)}</ol>
          <h3>Features</h3>
          <p>{packages[choice]}</p>
          {notes && <p className="letter-extra">{notes}</p>}
          <h3>Materials to gather</h3>
          <p>{preset.collect}</p>
          <h3>Before launch</h3>
          <p>{launchCheck}</p>
          <Check className="letter-check" aria-hidden="true" />
        </section>
        <div className="planner-files">
          <a href={"data:text/plain;charset=utf-8," + encodeURIComponent(file)} download="website-brief.txt"><Download aria-hidden="true" /> Download text</a>
          <button type="button" onClick={() => window.print()}><Printer aria-hidden="true" /> Print / PDF</button>
        </div>
        <div className="plan-cost">
          <p role="status">{pages.length} {pages.length === 1 ? "page" : "pages"} · Ghostmade <strong>{rate}</strong></p>
          <button type="button" onClick={() => start(plan.id)}><Sparkles size={19} aria-hidden="true"/> Review my enquiry <ArrowUpRight size={19} aria-hidden="true" /></button>
        </div>
        <small>The brief is free. Nothing is sent until you submit the enquiry. Domain and hosting fees are separate.</small>
      </div>
    </div>
    {dialogs}
  </>;
}
