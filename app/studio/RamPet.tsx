"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type MouseEvent } from "react";
import { X } from "lucide-react";
import { ByteDrawing } from "./ByteDrawing";

type Side = "left" | "right";
type Edge = "top" | "bottom";
type Corner = `${Edge}-${Side}`;
type Meal = "rest" | "chew" | "refill";
type Grip = { id: number; x: number; y: number; origin: DOMRect; moved: boolean };

const key="ghostmade-byte";
const replies=[
 "Just one byte.",
 "Tastes like RAMen.",
 "Got any more chips?",
 "I’m a little bit full.",
 "DDR-licious.",
 "Save room for cache.",
 "One last nibble…",
 "Eight bits. That’s me!",
];

const partingWords=[
 "An exorcism? In this economy?",
 "The power of Ctrl compels me!",
 "A simple “bye” would’ve worked.",
 "Exorcised on my lunch break.",
 "Relax! I only possess laptops.",
 "I said RAMen! RAMen!",
];

// Remember the last roll for this tab so a refresh or "Show pet" feels fresh.
function surprise<T extends string>(choices: readonly T[],kind:string):T{
  const storageKey=key+"-"+kind;
  let previous:string|null=null;
  try{previous=sessionStorage.getItem(storageKey)}catch{}
  const others=choices.filter(value=>value!==previous);
  const pool=others.length?others:choices;
  const next=pool[Math.floor(Math.random()*pool.length)];
  try{sessionStorage.setItem(storageKey,next)}catch{}
  return next;
}
function roomAbove(){
  return matchMedia("(min-width: 1101px)").matches || (document.querySelector(".site-header")?.getBoundingClientRect().bottom??0)<=0;
}
// Only reserve the small corner when it's clear. Leave the CTA, examples,
// gallery navigation and the print notification usable at every scroll offset.
const keepClear=[
 ".site-header .logo", ".header-tools", ".showroom .hero-copy", ".lockup", ".look-controls", ".showroom .mascot",
 ".work-controls", ".offer .button", ".guide-index", ".play-intro",
 ".demo-link", ".domain-note", ".keypad", ".deck-actions", ".monitor", ".press-controls",
 ".questions button", ".faq .text-link", ".footer-cta .button",
].join(",");

function blocked(controls:HTMLElement[],zone:Pick<DOMRect,"top"|"bottom"|"left"|"right">){
  return controls.some(ctrl=>{
    const r=ctrl.getBoundingClientRect();
    return r.width>0&&r.bottom>zone.top-5&&r.top<zone.bottom+5&&r.left<zone.right&&r.right>zone.left;
  });
}

function footerRise(){
  return Math.max(0,innerHeight-(document.querySelector(".footer-bar")?.getBoundingClientRect().top??innerHeight));
}

function arrive():Corner{
  const options:Corner[]=["bottom-left","bottom-right"];
  if(roomAbove())options.push("top-left","top-right");

  // Use the real CSS dimensions, safe-area insets and footer height when picking a free spot.
  const controls=Array.from(document.querySelectorAll<HTMLElement>(keepClear));
  const rise=footerRise()+"px";
  const probes=options.map(corner=>{
    const el=document.createElement("div");
    el.className="byte-seat";
    [el.dataset.edge,el.dataset.side]=corner.split("-");
    el.style.visibility="hidden";
    el.style.setProperty("--raise",rise);
    return el;
  });
  probes.forEach(el=>document.body.appendChild(el));
  const available=options.filter((_,index)=>!blocked(controls,probes[index].getBoundingClientRect()));
  probes.forEach(el=>el.remove());
  // On very short screens Byte waits until the first scroll clears a corner.
  return surprise(available.length?available:options,"corner");
}

function Byte({corner,change,farewell,close,keyboard}:{keyboard:boolean;corner:Corner;change:(corner:Corner)=>void;farewell:string;close:(e?:MouseEvent<HTMLButtonElement>)=>void}){
 const [edge,side]=corner.split("-") as [Edge,Side];
 const seat=useRef<HTMLDivElement>(null);
 const flight=useRef<Animation|null>(null);
 const eaten=useRef(0);
 const grip=useRef<Grip|null>(null);
 const pending=useRef(false);
 const count=useRef(0);
 const phase=useRef<Meal>("rest");
 const tasks=useRef<number[]>([]);
 const messageTimer=useRef(0);
 const [meal,setMeal]=useState<Meal>("rest");
 const [bites,setBites]=useState(0);
 const [reply,setReply]=useState("");
 const [reduced,reduce]=useState(false);
 const [parked,park]=useState(false);

 useEffect(()=>{
   const media=matchMedia("(prefers-reduced-motion: reduce)");
   const motion=()=>reduce(media.matches);
   const onHide=()=>{if(document.hidden) setReply("")};
   motion();
   media.addEventListener("change",motion);
   document.addEventListener("visibilitychange",onHide);
   return ()=>{
     media.removeEventListener("change",motion);
     document.removeEventListener("visibilitychange",onHide);
     window.clearTimeout(messageTimer.current);
     flight.current?.cancel();
     tasks.current.forEach(t=>window.clearTimeout(t));
   };
 },[]);

 useLayoutEffect(()=>{
   const el=seat.current!;
   const protect=Array.from(document.querySelectorAll<HTMLElement>(keepClear));
   let lastRise=-1;
   let frame=0;
   function layout(){
     frame=0;
     if(grip.current||farewell)return;
     // The mobile navigation needs both top corners when it's on screen.
     if(edge==="top"&&!roomAbove()){change(`bottom-${side}`);return}
     const zone=el.getBoundingClientRect();
     // Let Byte sit on the footer rule, where the show/hide setting lives.
     const rise=edge==="top"?0:footerRise();
     const top=edge==="top"?0:innerHeight-rise-zone.height;
     const bottom=top+zone.height;
     if(rise!==lastRise){
       el.style.setProperty("--raise",rise+"px");
       el.toggleAttribute("data-docked",rise>0);
       lastRise=rise;
     }
     if(el.contains(document.activeElement)&&document.activeElement?.matches(":focus-visible"))return;
     park(blocked(protect,{top,bottom,left:zone.left,right:zone.right}));
   }
   const check=()=>{if(!frame)frame=requestAnimationFrame(layout)};
   const observer=new ResizeObserver(check);
   observer.observe(document.body);
   observer.observe(el);
   window.addEventListener("scroll",check,{passive:true});
   window.addEventListener("resize",check);
   el.addEventListener("focusout",check);
   layout();
   return ()=>{
     cancelAnimationFrame(frame);
     observer.disconnect();
     window.removeEventListener("scroll",check);
     window.removeEventListener("resize",check);
     el.removeEventListener("focusout",check);
   }
 },[edge,side,change,farewell]);

 function pose(next:Meal){phase.current=next;setMeal(next)}
 function say(){
   const next=replies[count.current++%replies.length];
   setReply(next);
   window.clearTimeout(messageTimer.current);
   messageTimer.current=window.setTimeout(()=>setReply(""),2180);
 }
 function feed(byHand:boolean){
   if(phase.current!=="rest"){
     if(byHand)pending.current=true;
     return;
   }
   if(reduced){
     eaten.current=(eaten.current+1)%4;
     setBites(eaten.current);
     if(byHand)say();
     return;
   }
   tasks.current=[];
   const after=(ms:number,fn:()=>void)=>tasks.current.push(window.setTimeout(fn,ms));
   function finish(){
     pose("rest");
     if(pending.current){pending.current=false;after(40,()=>feed(true))}
   }
   pose("chew");
   after(305,()=>{
     eaten.current=Math.min(3,eaten.current+1);
     setBites(eaten.current);
     if(byHand)say();
   });
   after(1100,()=>{
     if(eaten.current<3){finish();return}
     pose("refill");
     after(245,()=>{eaten.current=0;setBites(0)});
     after(630,finish);
   })
 }
 const snack=useEffectEvent(()=>{
   if(!grip.current&&!document.hidden&&!document.querySelector("dialog[open], .ready-note, .main-nav.open"))feed(false);
 });
 useEffect(()=>{
   if(farewell){
     tasks.current.forEach(t=>window.clearTimeout(t));
     window.clearTimeout(messageTimer.current);
     return;
   }
   if(parked||reduced||meal!=="rest")return;
   const first=window.setTimeout(snack,bites===0?3200:7000);
   const again=window.setInterval(snack,9800);
   return ()=>{window.clearInterval(again);window.clearTimeout(first)}
 },[meal,reduced,parked,bites,farewell]);

 function grab(e:ReactPointerEvent<HTMLButtonElement>){
   if(farewell||!e.isPrimary||e.button!==0)return;
   flight.current?.cancel();
   const rect=seat.current!.getBoundingClientRect();
   grip.current={id:e.pointerId,x:e.clientX,y:e.clientY,origin:rect,moved:false};
   e.currentTarget.setPointerCapture(e.pointerId);
 }
 function move(e:ReactPointerEvent<HTMLButtonElement>){
   const g=grip.current;
   if(!g||g.id!==e.pointerId)return;
   const dx=e.clientX-g.x,dy=e.clientY-g.y;
   if(!g.moved&&Math.hypot(dx,dy)<6)return;
   const el=seat.current!;
   g.moved=true;
   el.dataset.moving="true";
   const x=Math.max(0,Math.min(innerWidth-el.offsetWidth,g.origin.x+dx));
   const y=Math.max(0,Math.min(innerHeight-el.offsetHeight,g.origin.y+dy));
   el.style.setProperty("--drag-x",(x-g.origin.x)+"px");
   el.style.setProperty("--drag-y",(y-g.origin.y)+"px");
 }
 function release(e:ReactPointerEvent<HTMLButtonElement>){
   const g=grip.current;
   if(!g||g.id!==e.pointerId)return;
   grip.current=null;
   if(!g.moved)return;
   const el=seat.current!;
   const end:Side=e.clientX<innerWidth/2?"left":"right";
   const destination:Edge=e.clientY<innerHeight/2&&roomAbove()?"top":"bottom";
   const from=el.getBoundingClientRect();
   delete el.dataset.moving;
   el.style.removeProperty("--drag-x");
   el.style.removeProperty("--drag-y");
   el.dataset.skipClick="true";
   window.setTimeout(()=>delete el.dataset.skipClick,140);
   if(e.type==="pointerup")change(`${destination}-${end}`);
   if(!reduced)requestAnimationFrame(()=>{
     if(!el.isConnected||grip.current)return;
     const to=el.getBoundingClientRect();
     const dx=from.x-to.x+(from.width-to.width)/2;
     const dy=from.y-to.y+(from.height-to.height)/2;
     flight.current=el.animate({transform:[`translate(${dx}px,${dy}px) scale(${from.width/to.width})`,"none"]},{duration:420,easing:"cubic-bezier(.18,.98,.31,1)"});
   })
 }
 const line=farewell||reply;
 return <div className="byte-seat" data-side={side} data-edge={edge} data-bye={farewell?true:undefined} data-keyboard={keyboard&&farewell?true:undefined} data-meal={farewell?"rest":meal} data-bites={bites} data-parked={parked&&!farewell} ref={seat} onKeyDown={e=>{if(e.key==="Escape")close()}}> 
    <div className="byte-dock">
      <button type="button" className="byte-feed" aria-label="Feed Byte some RAM"
       aria-describedby="byte-hint" disabled={!!farewell}
       onPointerDown={grab} onPointerMove={move} onPointerUp={release} onPointerCancel={release}
       onLostPointerCapture={release}
       onKeyDown={e=>{
         const targets:Record<string,Corner>={
          ArrowLeft:`${edge}-left`,ArrowRight:`${edge}-right`,
          ArrowUp:roomAbove()?`top-${side}`:corner,ArrowDown:`bottom-${side}`
         };
         if(Object.hasOwn(targets,e.key)){e.preventDefault();change(targets[e.key])}
       }}
       onClick={e=>{if(!e.detail||!seat.current?.dataset.skipClick)feed(true)}}>
        <ByteDrawing bites={bites}/>
      </button>
      <span className="sr-only" id="byte-hint">Tap for a bite. Drag or use the arrow keys to switch corners. Escape hides Byte.</span>
      <button type="button" className="byte-hide" aria-label="Hide Byte" aria-describedby="byte-restore" disabled={!!farewell} onClick={close}><X size={15} strokeWidth={2.6} aria-hidden="true"/></button>
      <span id="byte-restore" className="sr-only">You can bring Byte back in the footer.</span>
      {farewell&&<span className="byte-blessing" aria-hidden="true"/>}
      <span className="byte-note" aria-live="polite">{line&&<span key={line}>{line}</span>}</span>
    </div>
 </div>
}

export function RamPet(){
 const [corner,setCorner]=useState<Corner|null>(null);
 const [farewell,setFarewell]=useState("");
 const [keyboard,setKeyboard]=useState(false);

 useEffect(()=>{
   try{if(localStorage.getItem(key)==="hidden")return}catch{}
   const frame=requestAnimationFrame(()=>setCorner(arrive()));
   return ()=>cancelAnimationFrame(frame);
 },[]);

 useEffect(()=>{
   if(!farewell)return;
   const timer=window.setTimeout(()=>{
     setCorner(null);
     setFarewell("");
   },2650);
   return ()=>window.clearTimeout(timer);
 },[farewell]);

 function dismiss(e?:MouseEvent<HTMLButtonElement>){
   if(farewell)return;
   setKeyboard(!e?.detail);
   setFarewell(surprise(partingWords,"goodbye"));
   try{localStorage.setItem(key,"hidden")}catch{}
 }
 function show(){
   setCorner(arrive());
   try{localStorage.removeItem(key)}catch{}
 }
 return <>
  <button type="button" className="pet-setting" disabled={!!farewell} onClick={corner?dismiss:show}>
    {corner&&!farewell?"Hide pet":"Show pet"}
  </button>
  {corner&&<Byte keyboard={keyboard} corner={corner} change={setCorner} close={dismiss} farewell={farewell}/>}
 </>
}
