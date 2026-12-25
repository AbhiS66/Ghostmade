"use client";

import { useRef, useState, type CSSProperties, type PointerEvent, useEffect } from "react";
import { ChevronsLeftRight, RotateCcw } from "lucide-react";
import { MiniSite, Picture } from "../studio/Work";
import { Ghost } from "../studio/marks";
import { concepts } from "../studio/data";
import { Swatches } from "../studio/Concepts";

export function Compare(){
  const [split,setSplit]=useState(40);
  return <div className="comparison" style={{"--split":split+"%"} as CSSProperties}>
    <div className="split-panel">
      <MiniSite site={concepts[1]} full/>
      <div className="old-site" aria-hidden="true">
        <div>Crumb Bakery</div>
        <span>Home　 |　 Our menu　 |　 About us　 |　 Visit</span>
        <b>Welcome to Crumb.</b>
        <p>We have been making fresh bread and pastries since 2006. Open every day from 7 am.</p>
        <i>Click for menu</i>
        <Picture site={concepts[1]}/>
      </div>
      <div className="split-guide"><span><ChevronsLeftRight size={24}/></span></div>
      <input type="range" min="0" max="100" value={split} aria-label="How much of the original site to show" aria-valuetext={split+"% original design"} onChange={e=>setSplit(e.target.valueAsNumber)}/>
    </div>
    <div className="compare-actions">
      <button className="stage-action" aria-pressed={split===100} onClick={()=>setSplit(split===100?50:100)}>Before</button>
      <button className="stage-action" aria-pressed={split===0} onClick={()=>setSplit(split===0?50:0)}>After</button>
    </div>
  </div>
}

const colourNames=["Lavender","Peach","Sky"];

function Billboard({colour}:{colour:number}){
  return <div className={"billboard hue-"+colour}>
    <span>MONO</span>
    <Picture site={concepts[3]} full/>
    <strong>{colourNames[colour]}</strong>
  </div>
}

export function Paint(){
  const [previous,setPrevious]=useState(0);
  const [colour,setColour]=useState(0);
  const reveal=useRef<HTMLDivElement>(null);
  const switcher=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const el=reveal.current;
    if(!el||colour===previous||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const rect=el.getBoundingClientRect();
    const key=switcher.current!.querySelectorAll("button")[colour].getBoundingClientRect();
    const x=key.x+key.width/2-rect.x,y=key.y+key.height/2-rect.y;
    const r=Math.hypot(Math.max(x,rect.width-x),Math.max(y,rect.height-y))*1.27;
    const frames=Array.from({length:44},(_,i)=>{
      const t=i/43;
      const path=Array.from({length:96},(_,pt)=>{
        const a=pt/96*Math.PI*2;
        const radius=r*t*(1+.08*Math.cos(5*a+t*10)+.067*Math.sin(9*a-t*6)+.025*Math.cos(14*a+t*8));
        return (x+radius*Math.cos(a)).toFixed(1)+"px "+(y+radius*Math.sin(a)).toFixed(1)+"px";
      }).join(",");
      return {clipPath:"polygon("+path+")"};
    });
    const wave=el.animate(frames,{duration:920,easing:"cubic-bezier(.46,.03,.18,1)"});
    return ()=>wave.cancel();
  },[previous,colour]);
  return <div className="paint">
    <Billboard colour={previous}/>
    <div ref={reveal} className="paint-surface" aria-live="polite"><Billboard colour={colour}/></div>
    <div className="paint-swatches" ref={switcher}>
      <Swatches choice={colour} select={i=>{if(i!==colour){setPrevious(colour);setColour(i)}}}/>
    </div>
  </div>
}

const friends=[[15,68],[52,27],[81,56]];

export function Spotlight() {
  const [found,setFound]=useState<number[]>([]);
  const stage=useRef<HTMLDivElement>(null);
  const all=found.length===friends.length;
  function position(x:number,y:number){
    const el=stage.current!;
    el.style.setProperty("--x",x+"%");
    el.style.setProperty("--y",y+"%");
  }
  function locate(e:PointerEvent<HTMLDivElement>){
    const rect=e.currentTarget.getBoundingClientRect();
    position((e.clientX-rect.left)/rect.width*100,(e.clientY-rect.top)/rect.height*100);
  }
  function collect(i:number) {
    position(friends[i][0],friends[i][1]);
    if(!found.includes(i))setFound([...found,i]);
  }
  return <div className={"spotlight "+(all?"solved":"")} ref={stage} onPointerDown={locate} onPointerMove={locate}>
    <div className="night-image"><Picture site={concepts[0]} full/></div>
    <div className="beam">
      <Picture site={concepts[0]} full/>
      {friends.map(([x,y],i)=><button key={i} className="hidden-ghost"
        style={{left:x+"%",top:y+"%"}} aria-label={"Find ghost "+(i+1)}
        disabled={found.includes(i)} onFocus={()=>position(x,y)} onClick={()=>collect(i)}><Ghost smile/></button>)}
    </div>
    <div className="torch-count" aria-live="polite">
      {all?"All ghosts found!":<>{[0,1,2].map(n=><Ghost key={n} className={n<found.length?"lit":""}/>)}<span>{found.length} / 3 found</span></>}
      {all&&<button className="stage-action" onClick={()=>{setFound([]);position(27,36)}}><RotateCcw size={16}/>Reset</button>}
    </div>
  </div>
}
