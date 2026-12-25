"use client";
import { useState, useEffect } from "react";
import { Playground } from "./playground/Playground";
import { Press } from "./studio/Press";
import { Header, Hero } from "./studio/Hero";
import { Work } from "./studio/Work";
import { Pricing, FAQ, Footer } from "./studio/Sections";
import { Brief, Privacy } from "./studio/Modal";
import { Concepts } from "./studio/Concepts";
import { effects, type Example, type Plan, type Effect, type StartBrief, type Direction } from "./studio/data";

export default function Studio() {
  const [preview,setPreview]=useState<Example|null>(null);
  const [active,setActive]=useState(false);
  const [plan,setPlan]=useState<Plan>("unsure");
  const [reference,setReference]=useState<Example|null>(null);
  const [extras,setExtras]=useState<Effect[]>([]);
  const [style,setStyle]=useState<Direction|null>(null);
  const [privacy,setPrivacy]=useState(false);
  useEffect(()=>{
    try{
      const saved=JSON.parse(sessionStorage.getItem("ghostmade-effects")||"[]");
      if(Array.isArray(saved))setExtras(effects.filter(e=>saved.includes(e.id)).map(e=>e.id));
    }catch{}
  },[]);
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
  return <>
    <div id="top"/>
    <a className="skip" href="#main">Skip to content</a>
    <Header start={start} saved={extras.length}/>
    <main id="main">
      <Hero start={start} like={setStyle}/>
      <Work preview={setPreview}/>
      <Pricing start={start} preview={setPreview}/>
      <Playground start={start} toggle={toggle} extras={extras}/>
      <Press/>
      <FAQ start={start}/>
    </main>
    <Footer start={start} privacy={()=>setPrivacy(true)}/>
    {privacy&&<Privacy close={()=>setPrivacy(false)}/>}
    {preview&&<Concepts example={preview} close={()=>setPreview(null)} browse={setPreview} start={start}/>}
    <Brief stylePick={style} clearStyle={()=>setStyle(null)} open={active} close={()=>setActive(false)} plan={plan} choose={setPlan} example={reference}
      extras={extras} toggle={toggle} clearExample={()=>setReference(null)}
      reset={()=>{save([]);setStyle(null);setReference(null);setPlan("unsure")}}/>
  </>
}
