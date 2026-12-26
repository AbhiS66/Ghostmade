"use client";

import { useState, useSyncExternalStore } from "react";
import { Brief, type BriefDefaults } from "./Modal";
import { Concepts } from "./Concepts";
import { effects, type Example, type Plan, type Effect, type StartBrief, type Direction } from "./data";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

function savedEffects() {
  try {
    const saved = JSON.parse(sessionStorage.getItem("ghostmade-effects") || "[]");
    if (Array.isArray(saved)) return effects.filter(e => saved.includes(e.id)).map(e => e.id).join(",");
  } catch {}
  return "";
}

export function useProject(initialPlan: Plan = "unsure", defaults?: BriefDefaults) {
  const [preview,setPreview]=useState<Example|null>(null);
  const [active,setActive]=useState(false);
  const [plan,setPlan]=useState<Plan>(initialPlan);
  const [reference,setReference]=useState<Example|null>(null);
  const saved = useSyncExternalStore(subscribe, savedEffects, () => "");
  const [edited, setExtras] = useState<Effect[] | null>(null);
  const extras = edited ?? (saved ? saved.split(",") as Effect[] : []);
  const [style,setStyle]=useState<Direction|null>(null);
  function save(list:Effect[]){
    setExtras(list);
    try{sessionStorage.setItem("ghostmade-effects",JSON.stringify(list))}catch{}
  }
  function toggle(effect:Effect){
    save(extras.includes(effect)?extras.filter(e=>e!==effect):[...extras,effect]);
  }
  const start:StartBrief=(choice,example)=>{
    if (choice) setPlan(choice);
    if (example) setReference(example);
    setPreview(null);
    setActive(true);
  };
  const dialogs = <>
    {preview&&<Concepts example={preview} close={()=>setPreview(null)} browse={setPreview} start={start}/>}
    <Brief defaults={defaults} stylePick={style} clearStyle={()=>setStyle(null)} open={active} close={()=>setActive(false)} plan={plan} choose={setPlan} example={reference}
      extras={extras} toggle={toggle} clearExample={()=>setReference(null)}
      reset={()=>{save([]);setStyle(null);setReference(null);setPlan(initialPlan)}}/>
  </>;
  return { start, setStyle, setPreview, toggle, extras, dialogs };
}
