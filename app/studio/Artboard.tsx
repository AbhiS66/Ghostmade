"use client";
import { useEffect,useRef,useState,type ReactNode } from "react";
import {directions,type Direction} from "./data";

function Flora(){
  return <><div className="garden-arch">
    <div className="garden-sun"/>
    <svg viewBox="0 0 450 320" preserveAspectRatio="none">
      <path fill="#a7bcab" d="M0 60Q150 37 291 111T450 125V320H0Z"/>
      <path fill="#819d84" d="M0 253C189 243 313 81 450 69V320H0Z"/>
      <path fill="#426757" d="M0 101Q167 147 304 261L450 320H0Z"/>
      <path fill="#1a453b" d="M0 320Q302 290 450 142V320Z"/>
    </svg>
  </div>
  {["left","right"].map(side=><svg key={side} viewBox="0 0 120 200" className={"garden-sprig sprig-"+side}>
    <path d="M2 198Q104 135 89 27" fill="none" stroke="currentColor" strokeWidth="3"/>
    <path d="M92 59Q57 35 92 0Q107 21 92 59M91 91Q90 54 120 45Q117 85 91 91M81 99Q35 87 46 46Q78 61 81 99M72 134Q78 94 119 104Q110 129 72 134M56 151Q14 146 11 95Q50 105 56 151"/>
  </svg>)}

  </>
}
function Turbo(){
  return <><div className="turbo-mark"><i/><i/><i/></div>
    <svg className="race-star" viewBox="0 0 120 120">
      <path d="M75 0 73 40 114 21 85 52 120 62 79 72 103 110 63 83 49 120 45 80 5 102 36 66 0 52 40 49 28 6 56 35Z"/>
    </svg><div className="race-check"/>
  </>
}
function Arcade(){
  return <div className="arcade-game">
    <div className="sky-blocks"/><div className="pixel-clouds"/>
    <svg className="extra-life" viewBox="0 0 13 11" fill="#202052" shapeRendering="crispEdges">
      <path d="M0 2h1V1h1V0h3v1h1v1h1V1h1V0h3v1h1v1h1v4h-1v1h-1v1h-1v1H9v1H8v1H5v-1H4V9H3V8H2V7H1V6H0Z"/>
      <path fill="#fe496f" d="M1 2h1V1h3v1h1v1h1V2h1V1h3v1h1v4h-1v1h-1v1H9v1H8v1H5V9H4V8H3V7H2V6H1Z"/>
      <path fill="white" d="M2 2h2v1H3v1H2Z"/>
    </svg>
    <div className="pixel-floor"/>
  </div>
}
const glyphs:Record<string,string[]> = {
 F:["11111","10000","10000","11110","10000","10000","10000"],
 Y:["10001","10001","01010","00100","00100","00100","00100"],
 O:["01110","10001","10001","10001","10001","10001","01110"],
 U:["10001","10001","10001","10001","10001","10001","01110"],
 R:["11110","10001","10001","11110","10100","10010","10001"],
 W:["10001","10001","10001","10101","10101","10101","01010"],
 E:["11111","10000","10000","11110","10000","10000","11111"],
 B:["11110","10001","10001","11110","10001","10001","11110"],
 S:["01111","10000","10000","01110","00001","00001","11110"],
 I:["111","010","010","010","010","010","111"],
 T:["11111","00100","00100","00100","00100","00100","00100"],
 J:["00111","00010","00010","00010","00010","10010","01100"],
 "₹":["11111","00110","11111","00100","11000","00100","00011"],
 "9":["01110","10001","10001","01111","00001","00001","11110"],
 ".":["0","0","0","0","0","1","1"],
 A:["01110","10001","10001","11111","10001","10001","10001"]
};
function Bits({text}:{text:string}){
  let path="", offset=0;
  for(const letter of text){
    const rows=glyphs[letter];
    if(!rows){offset+=3;continue}
    rows.forEach((row,y)=>{for(let i=0;i<row.length;i++)if(row[i]==="1")path+="M"+(i+offset)+" "+y+"h1v1h-1Z"});
    offset+=rows[0].length+1;
  }
  return <svg viewBox={"0 0 "+(offset-1)+" 7"} fill="currentColor" preserveAspectRatio="none" aria-hidden="true"><path d={path}/></svg>
}

const makeLetter= (char:string,i:number)=> <span key={i} className="glyph">{char}</span>;
function Headline({look}:{look:Direction}){
 const heading=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{
   const h=heading.current!;
   const run=h.querySelector<HTMLElement>(".letter-run")!;
   const area=h.closest("section")!;
   const reduce=matchMedia("(prefers-reduced-motion: reduce)");
   const type=Array.from(h.querySelectorAll<HTMLElement>(".glyph"));
   const points=type.map(el=>({el,x:0,y:0,dx:0,dy:0,vx:0,vy:0,tx:0,ty:0}));
   let frame=0,prev=0;
   function animate(time:number){
    frame=0;
    const dt=Math.min(1.5,Math.max(.42,(time-prev)/16.667));prev=time;
    let next=false;
    for(const p of points){
     p.vx=(p.vx+(p.tx-p.dx)*.115*dt)*Math.pow(.73,dt);
     p.vy=(p.vy+(p.ty-p.dy)*.115*dt)*Math.pow(.73,dt);
     p.dx+=p.vx*dt;p.dy+=p.vy*dt;
     if(Math.abs(p.tx-p.dx)+Math.abs(p.ty-p.dy)+Math.abs(p.vx)+Math.abs(p.vy)>.07)next=true;
     else{p.dx=p.tx;p.dy=p.ty;p.vx=p.vy=0}
     p.el.style.transform=p.dx||p.dy?"translate("+p.dx+"px,"+p.dy+"px) rotate("+p.dx*.33+"deg)":"";
    }
    if(next)frame=requestAnimationFrame(animate);
   }
   function wake(){if(!frame&&type.length)frame=requestAnimationFrame(animate)}
   function center(){points.forEach(p=>{p.tx=0;p.ty=0});wake()}
   function place(){
    const scale=h.clientWidth/Math.max(run.offsetWidth,1);
    run.style.setProperty("--fit",String(scale));
    const outer=h.getBoundingClientRect();
    points.forEach(p=>{
      const rect=p.el.getBoundingClientRect();
      p.x=rect.x+rect.width/2-outer.left-p.dx*scale;
      p.y=rect.y+rect.height/2-outer.top-p.dy;
    });
   }
   function move(event:PointerEvent){
    if(reduce.matches||!points.length)return;
    const held=area.querySelector(".floater:active");
    if(!held&&event.pointerType==="touch")return;
    const rect=h.getBoundingClientRect();
    const radius=held?Math.min(rect.width*.3,rect.height*1.65):Math.min(rect.width*.19,rect.height*.95);
    const mx=event.clientX-rect.x,my=event.clientY-rect.y;
    for(const p of points){
      const x=p.x-mx,y=p.y-my,d=Math.hypot(x,y);
      const force=Math.max(0,1-d/radius)**2;
      p.tx=Math.sign(x)*force*(held?26:7);
      p.ty=-force*radius*(held?.31:.17);
    }
    wake();
   }
   const obs=new ResizeObserver(place);obs.observe(h);obs.observe(run);
   place();
   area.addEventListener("pointermove",move);
   area.addEventListener("pointerleave",center);
   area.addEventListener("pointerup",center);
   area.addEventListener("pointercancel",center);
   return ()=>{
     obs.disconnect();cancelAnimationFrame(frame);
     area.removeEventListener("pointermove",move);
     area.removeEventListener("pointerleave",center);
     area.removeEventListener("pointerup",center);
     area.removeEventListener("pointercancel",center);
   }
 },[look])
 return <h1 className="lockup" ref={heading} id="intro">
  <span className="sr-only">Websites for ₹999</span>
  <span className="letter-run" key={look} aria-hidden="true">
    {["Websites","for ₹999"].map((word,i)=>
      <span key={i} className="letter-line">{look==="arcade"?<Bits text={word.toUpperCase()}/>:
        Array.from(word).map((ch,j)=>makeLetter(ch,j+i*8))}
      </span>
    )}
  </span>
 </h1>
}

function StyleKeys({look,choose}:{look:Direction,choose:(style:Direction)=>void}){
 const [hover,setHover]=useState<Direction|null>(null);
 const active=directions.find(d=>d.id===(hover||look))!;
 return <div className="look-controls">
   <span className="try-font" aria-hidden="true">Switch styles
     <svg viewBox="0 0 93 54" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.7" fill="none">
      <path d="M89 10Q45-9 26 12C19 20 38 29 41 17 44 3 10-5 10 48M3 36l7 14 11-13"/>
     </svg>
   </span>
   <div className="style-deck">
    <div className="tuning"><i className="led" key={active.name}/><span>{active.name}</span><span className="vent"/></div>
    <div role="group" aria-label="Try a design style" className="style-rack">
     {directions.map(({id,name})=><button key={id} aria-label={name+" style"} data-style={id}
        onPointerEnter={e=>{if(e.pointerType==="mouse")setHover(id)}} onPointerLeave={()=>setHover(null)}
        onFocus={e=>{if(e.currentTarget.matches(":focus-visible"))setHover(id)}} onBlur={()=>setHover(null)}
        onClick={()=>choose(id)} aria-pressed={look===id}>
       <span aria-hidden="true">{id==="arcade"?<Bits text="A"/>:null}</span>
     </button>)}
    </div>
   </div>
 </div>
}

export function Artboard({look,choose,children}:{look:Direction,choose:(style:Direction)=>void,children:ReactNode}) {
 const Stage=look==="bloom"?Flora:look==="volt"?Turbo:look==="arcade"?Arcade:null;
 return <>
   <Headline look={look}/>
   {Stage&&<div className="set" key={look} aria-hidden="true"><Stage/></div>}
   {children}
   <StyleKeys look={look} choose={choose}/>
 </>
}
