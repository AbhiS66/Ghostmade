"use client";

import Image from "next/image";
import { Download } from "lucide-react";
import { useState } from "react";
import type { Guide } from "./content";

const items = ["Doctor’s profile", "Hours by location", "Directions and access", "Schedule changes"];

export function PracticeNotes({ steps }: Pick<Guide, "steps">) {
  const [ready, setReady] = useState(() => steps.map(() => false));
  const count = ready.filter(Boolean).length;
  const list = steps.map(([,text],i) => (ready[i] ? "[x] " : "[ ] ") + items[i] + "\n" + text);
  const file = ["Practice website checklist", "Use public practice details only. Leave patient information out of the brief.", ...list].join("\n\n");

  return <div className="practice-board">
    <div className="practice-pad">
      <Image src="/guides/pen.webp" alt="" width={780} height={260} unoptimized />
      <span className="pad-clip" aria-hidden="true"/>
      <div className="pad-label"><b>Practice details</b>
        <span role="status">{count} / {steps.length} ready</span>
      </div>
      {steps.map(([,text],i) => <label key={items[i]}>
        <input type="checkbox" className="sr-only" aria-label={items[i]} checked={ready[i]}
          onChange={() => setReady(ready.map((value,j) => i === j ? !value : value))} />
        <svg aria-hidden="true" viewBox="0 0 40 40" width="36" height="36" fill="none">
          <rect x="4" y="6" width="30" height="30" rx="5" stroke="currentColor" strokeWidth="1.6" />
          <path d="M8 18q8 4 10 11Q23 14 38 1" pathLength="1" stroke="#1e51d3" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <span><strong>{items[i]}</strong>{text}</span>
      </label>)}
      <div className="pad-end">
        <span>Public information only</span>
        <a href={"data:text/plain;charset=utf-8," + encodeURIComponent(file)} download="practice-checklist.txt">
          <Download size={18} aria-hidden="true" /> Save checklist
        </a>
      </div>
    </div>
  </div>;
}
