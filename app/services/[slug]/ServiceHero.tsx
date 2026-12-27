"use client";

import { useState } from "react";
import { BookingDesk } from "./BookingDesk";
import { ArrowUpRight } from "lucide-react";
import { concepts, rupees } from "../../studio/data";
import { MiniSite } from "../../studio/Work";
import { useProject } from "../../studio/useProject";
import type { Service } from "../content";

export function ServiceHero({ service }: { service: Omit<Service, "sections"> }) {
  const [project, setProject] = useState<string>();
  const { start, setPreview, dialogs } = useProject(service.id, { project });
  const concept = concepts.find(c => c.id === service.demo)!;
  return <>
    <div className="service-hero">
      <div>
        <h1>{service.heading}</h1>
        <p className="service-price">{rupees(service.amount)}{service.id === "custom" && " / hour"}</p>
        <p>{service.intro}</p>
        <button className="button orange" onClick={() => { setProject(undefined); start(service.id); }}>{service.action}</button>
        {service.id === "dashboard" && <a className="desk-link" href="#studio">Try a studio or workshop booking ↓</a>}
      </div>
      <button className="service-demo" onClick={() => setPreview(service.demo)}>
        <MiniSite site={concept} priority />
        <span>{service.demoLabel} <ArrowUpRight aria-hidden="true" /></span>
      </button>
    </div>
    {service.id === "dashboard" && <BookingDesk plan={brief => { setProject(brief); start("dashboard"); }} />}
    {dialogs}
  </>;
}
