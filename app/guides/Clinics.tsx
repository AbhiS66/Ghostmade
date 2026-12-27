"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { projects, projectUrl } from "../portfolio/projects";

export function Clinics() {
  const [active, choose] = useState(0);
  const current = projects[active];
  return <div className="track-gallery">
    <div className="track-roster" role="group" aria-label="Choose a clinic to preview">
      {projects.map((project, index) => (
        <button key={project.slug} type="button" onClick={() => choose(index)}
          aria-controls="clinic-screen" aria-pressed={index === active}>
          <span>0{index + 1}</span>{project.name}
        </button>
      ))}
    </div>
    <div id="clinic-screen" className="clinic-screen">
      {projects.map((project,index) => (
        <a key={project.slug} data-chosen={index === active} aria-hidden={index !== active}
          tabIndex={index === active ? 0 : -1} href={projectUrl(project)} target="_blank" rel="noopener noreferrer"
          aria-label={"Visit " + project.name + " in a new tab"}>
          <Image src={"/portfolio/" + project.slug + ".webp"} width={1440} height={932} alt={project.name + " desktop homepage"} loading="lazy" unoptimized />
          <Image src={"/portfolio/" + project.slug + "-phone.webp"} width={406} height={855} alt={project.name + " mobile homepage"} loading="lazy" unoptimized />
        </a>
      ))}
    </div>
    <div className="track-report" aria-live="polite" aria-atomic="true">
      <p>{current.description}</p>
      <a href={projectUrl(current)} target="_blank" rel="noopener noreferrer">{current.domain} <ArrowUpRight aria-hidden="true" size={18} /></a>
    </div>
  </div>;
}
