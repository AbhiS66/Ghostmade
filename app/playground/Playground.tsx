"use client";

import { useState, useEffect, useRef, type ComponentType } from "react";
import { Waves, PanelsTopLeft, Blend, CaseSensitive, Check, CheckCircle2, ClipboardList, Columns2, Flashlight, Layers3, Plus } from "lucide-react";
import { effects, type Effect, type StartBrief } from "../studio/data";
import { Ghost } from "../studio/marks";
import { Handoff } from "./Handoff";
import { Lens } from "./Lens";
import { Particles } from "./Particles";
import { Compare, Paint, Spotlight } from "./Scenes";

const fetchDemos = {
  explode: () => import("./Camera"),
  type: () => import("./Gravity"),
};
const warm = (id: Effect) => {
  if ((navigator as Navigator & {connection?:{saveData:boolean}}).connection?.saveData) return;
  if (id==="explode"||id==="type") void fetchDemos[id]().catch(()=>{});
  if (id==="liquid"||id==="handoff") {const image=new Image();image.src="/images/gulp-sm.webp"}
  if (id==="compare") {
    for (const name of ["alpine", "alpine-sketch"]) new Image().src="/images/"+name+".webp";
  }
  if (id==="paint"||id==="torch") {
    const picture = new Image();
    picture.src="/images/"+(id==="paint"?"phones":"ridge")+".webp";
  }
};

function Simulation({id}:{id:keyof typeof fetchDemos}) {
  const [Demo,setDemo] = useState<ComponentType|null>(null);
  const [failed,setFailed] = useState(false);
  const [attempt,setAttempt]=useState(0);
  useEffect(()=>{
    let active = true;
    setFailed(false);
    fetchDemos[id]().then(d=>{if(active)setDemo(()=>d.default)}).catch(()=>{if(active)setFailed(true)});
    return ()=>{active=false};
  },[id,attempt]);
  if(Demo)return <Demo/>;
  return <div className="loading-scene" role="status">
    <Ghost/>
    {failed?<><span>Couldn’t load this effect.</span><button className="stage-action" onClick={()=>setAttempt(prev=>prev+1)}>Try again</button></>:"Loading the demo…"}
  </div>
}
function Dots(){
  return <svg viewBox="0 0 28 28" fill="currentColor">
    {Array.from({length:25},(_,i)=>{
      const x=(i%5)-2,y=Math.floor(i/5)-2;
      return <circle key={i} cx={14+x*5} cy={14+y*5} r={2.44-.55*Math.hypot(x,y)}/>
    })}
  </svg>
}
const symbols=[Dots,Layers3,Columns2,CaseSensitive,Blend,Flashlight,PanelsTopLeft,Waves];

function Scene({id,active}:{id:Effect,active:boolean}){
  switch(id){
    case "particles":return <Particles active={active}/>;
    case "compare":return <Compare/>;
    case "paint":return <Paint/>;
    case "torch":return <Spotlight/>;
    case "handoff":return <Handoff/>;
    case "liquid":return <Lens/>;
    default:return <Simulation id={id}/>;
  }
}

export function Playground({extras,toggle,start}:{extras:Effect[],toggle:(id:Effect)=>void,start:StartBrief}) {
  const [on,setOn]=useState<Effect>("particles");
  const [used,setUsed]=useState(false);
  const root = useRef<HTMLElement>(null);
  const machine=useRef<HTMLDivElement>(null);
  const token=useRef<HTMLSpanElement>(null);
  const SelectedSymbol=symbols[effects.findIndex(e=>e.id===on)];
  const current=effects.find(e=>e.id===on)!;
  const selected=extras.includes(on);
  function addToBrief(){
    toggle(on);
    const box=machine.current;
    const chip=token.current;
    if (selected||!chip?.animate||!box||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const key=box.querySelector('.key[aria-pressed="true"] svg');
    const count=box.querySelector('.view-brief b');
    if(!key || !count)return;
    const rect=box.getBoundingClientRect();
    const from=key.getBoundingClientRect();
    const to=count.getBoundingClientRect();
    const x=from.x+from.width/2-rect.x, y=from.y+from.height/2-rect.y;
    const dx=to.x+to.width/2-rect.x-x, dy=to.y+to.height/2-rect.y-y;
    const path=Array.from({length:25},(_,i)=>{
      const t=i/24, arc=Math.sin(Math.PI*t);
      const tx=x+dx*t+arc*38, ty=y+dy*t-arc*52;
      return {transform:"translate("+tx+"px,"+ty+"px) rotate("+(-14+31*t)+"deg) scale("+(.48+.59*arc)+")",opacity:Math.min(1,(1-t)*8)};
    });
    chip.animate(path,{duration:600,easing:"cubic-bezier(.39,.12,.44,1)"});
    count.animate({transform:["scale(1)","scale(1.28)","scale(1)"]},{duration:330,delay:465,easing:"ease-out"});
  }
  useEffect(()=>{
    const observer = new IntersectionObserver(([e])=>{
      if(e.isIntersecting) {setUsed(true);observer.disconnect()}
    },{rootMargin:"400px"});
    observer.observe(root.current!);
    return ()=>observer.disconnect()
  },[]);
  return <section className="playground" aria-labelledby="lab-name" id="playground" ref={root}>
    <div className="wrap">
      <div className="play-intro">
        <div>
          <h2 className="section-title" id="lab-name">The playground<span>.</span></h2>
          <p>Can’t describe that thing you saw on a website? Try it here.<br className="desktop-break"/> Add your favourites to your brief. Premium effects are quoted separately.</p>
        </div>
        <div className="play-scribble" aria-hidden="true">Go on, press stuff.
          <svg viewBox="0 0 78 61" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M69 4C45 2 34 6 26 17c-9 13-4 19 4 18S39 19 27 19 6 40 11 55m-8-8 9 10 6-11"/>
          </svg>
        </div>
      </div>
      <div className="instrument" ref={machine}>
        <span key={on} aria-hidden="true" className="brief-token" ref={token}><SelectedSymbol/></span>
        <i className="screw s1"/><i className="screw s2"/><i className="screw s3"/><i className="screw s4"/>
        <div className="bezel">
          <div className="monitor" role="group" aria-label={current.title+" demo"}>
            <div className="scene" key={on}><Scene id={on} active={used}/></div>
          </div>
        </div>
        <div className="deck">
          <div className="machine-brand" aria-hidden="true"><b><Ghost/> Ghostmade</b><i/></div>
          <div className="keypad" role="group" aria-label="Choose an effect">
            {effects.map(({id,short,title},i)=>{
              const Icon=symbols[i];
              return <button className="key" aria-label={short+" — "+title} key={id} onClick={()=>{setUsed(true);setOn(id)}} aria-pressed={on===id}
                onPointerEnter={()=>warm(id)} onFocus={()=>warm(id)}>
                <span><Icon aria-hidden="true"/>{short}{extras.includes(id)&&<CheckCircle2 size={16} className="key-check" aria-label="Saved"/>}</span>
              </button>
            })}
          </div>
          <div className="machine-readout" aria-live="polite" aria-atomic="true">
            <h3>{current.title}</h3><p>{current.note}</p>
          </div>
          <div className="deck-actions">
            <button className="add-to-brief" aria-pressed={selected} onClick={addToBrief}>
              {selected?<><Check size={20} aria-hidden="true"/> Added to brief</>:<><Plus size={20} aria-hidden="true"/>Add to brief</>}
            </button>
            <button className="view-brief" onClick={()=>start()} title="View brief">
              <ClipboardList size={20} aria-hidden="true"/><span className="sr-only">View</span> <span className="brief-word">Brief</span> <b>{extras.length}</b> <span className="sr-only">effects added</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
}
