"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, Monitor, Smartphone, X } from "lucide-react";
import { Ghost, Rays } from "../studio/marks";
import { projectUrl, type Project } from "./projects";
import { Signal } from "./Signal";

type ViewerProps = { project: Project; step: (offset: number) => void };

export function Viewer({ project, step }: ViewerProps) {
  const [phone, setPhone] = useState(false);
  const [asleep, setAsleep] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const image = "/portfolio/" + project.slug;

  useEffect(() => {
    function key(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return;
      if (document.querySelector("dialog[open]") && !dialog.current?.open) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        step(event.key === "ArrowLeft" ? -1 : 1);
      }
    }
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [step]);

  function enlarge() {
    setExpanded(true);
    dialog.current?.showModal();
  }
  function down(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    swiped.current = false;
    drag.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event: PointerEvent<HTMLButtonElement>) {
    const el = event.currentTarget;
    const box = el.getBoundingClientRect();
    if (drag.current) {
      const dx = event.clientX - drag.current.x;
      if (Math.abs(dx) > 8) swiped.current = true;
      el.style.setProperty("--pull", Math.tanh(dx / box.width) * 36 + "%");
    } else if (event.pointerType === "mouse") {
      const y = (event.clientY - box.top) / box.height;
      el.style.setProperty("--pan", Math.min(1, Math.max(0, (y - .23) * 1.5)) * 100 + "%");
    }
  }
  function finish(event: PointerEvent<HTMLButtonElement>) {
    if (!drag.current) return;
    const dx = event.clientX - drag.current.x;
    const dy = event.clientY - drag.current.y;
    drag.current = null;
    event.currentTarget.style.removeProperty("--pull");
    if (event.type === "pointerup" && Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
      swiped.current = true;
      step(dx < 0 ? 1 : -1);
    }
  }
  function controls(full: boolean) {
    return <div className="view-keys" role="group" aria-label="Preview controls">
      <button aria-label="Previous website" title="Previous website" onClick={() => step(-1)}><ArrowLeft/></button>
      <button aria-label="Next website" title="Next website" onClick={() => step(1)}><ArrowRight/></button>
      <button aria-label="Desktop view" title="Desktop view" aria-pressed={!phone}
        onClick={() => { setAsleep(false); setPhone(false) }}><Monitor/></button>
      <button aria-label="Phone view" title="Phone view" aria-pressed={phone}
        onClick={() => { setAsleep(false); setPhone(true) }}><Smartphone/></button>
      {full
        ? <button aria-label="Close preview" title="Close preview" onClick={() => dialog.current?.close()}><X/></button>
        : <button aria-label="Expand preview" title="Expand preview" onClick={() => { setAsleep(false); enlarge() }}><Maximize2/></button>}
    </div>;
  }
  const view = phone ? "phone" : "desktop";
  return <>
    <div className="client-monitor" data-sleep={asleep} data-view={view}>
      <img className="monitor-shell" src="/portfolio/monitor.webp" alt="" fetchPriority="high" width={1448} height={1086} draggable={false} />
      <button className="monitor-screen" id="client-screen"
        aria-label={asleep ? "Wake monitor" : `Enlarge ${project.name} ${view} preview`}
        onPointerDown={down} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish}
        onLostPointerCapture={finish} onPointerLeave={e => e.currentTarget.style.removeProperty("--pan")}
        onClick={event => {
          if (event.detail && swiped.current) return;
          if (asleep) setAsleep(false);
          else enlarge();
        }}>
        <span className="monitor-content">
          <img key={project.slug} src={image+".webp"} alt={project.name+" desktop homepage"} width={1440} height={932} draggable={false} />
          <Signal source={image} />
        </span>
        {asleep && <span className="sleep-ghost"><Ghost smile/></span>}
      </button>
      {phone && !asleep && <button className="monitor-phone" aria-label={"Enlarge "+project.name+" phone preview"} onClick={enlarge}>
        <img src={image+"-phone.webp"} alt={project.name+" mobile homepage"} width={406} height={855} draggable={false}/>
      </button>}
      <button className="power" aria-label={asleep ? "Turn monitor on" : "Turn monitor off"}
        title={asleep ? "Wake up" : "Sleep"} onClick={() => setAsleep(!asleep)} />
      {controls(false)}
      <span className="station-note" aria-hidden="true"><Rays/>Try phone view</span>
    </div>
    <dialog className="large-preview" ref={dialog} aria-label={project.name + " website preview"}
      onClose={() => setExpanded(false)} onClick={event => { if (event.target === dialog.current) dialog.current.close() }}>
      {expanded && <>
        <img src={image + (phone ? "-phone" : "") + ".webp"} alt={project.name+" "+view+" homepage"} />
        <div className="preview-bar">
          <a href={projectUrl(project)} target="_blank" rel="noopener noreferrer">{project.domain}<ArrowUpRight size={18}/></a>
          {controls(true)}
        </div>
      </>}
    </dialog>
  </>;
}
