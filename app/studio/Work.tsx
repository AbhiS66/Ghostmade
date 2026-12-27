"use client";

import { useRef, useState, useEffect, useLayoutEffect, type PointerEvent as ReactPointerEvent, type CSSProperties } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Mountain, Menu, Plus, ShoppingBag, Hand, AudioLines } from "lucide-react";
import Link from "next/link";
import { concepts, type Concept, type Example } from "./data";
import { Spark, Rays } from "./marks";

// Silhouettes occupy the same crop as the photographs, including the cutouts.
const outlines: Record<Example, string> = {
  ridge: '<path fill="#365a47" d="M0 0h100v100H0z"/><path fill="#1b3c31" d="M0 62 50 37 100 66v34H0zM60 74V45l13-23 13 23v29z"/>',
  stride: '<path fill="#29292b" d="M0 0h100v100H0z"/><path fill="#151516" d="M37 100Q42 60 61 41Q55 1 76 4L90 28L86 29L83 48L74 49L72 100Z"/>',
  phones: '<g fill="none" stroke="#a192d7" stroke-linecap="round"><path stroke-width="9" d="M14 59Q11 4 53 8T84 68"/><path stroke-width="26" d="M26 51L19 69M72 63L61 83"/></g>',
  croissant: '<path fill="#f69165" d="M9 78Q6 57 15 50Q12 29 28 31Q46 10 64 21Q79 22 80 33Q98 38 90 68L75 58Q56 75 38 68Q21 76 9 78Z"/>',
  gulp: '<path fill="#ff9d20" d="M26 5Q50 2 74 5L79 13V90L74 96H26L21 90V13Z"/>',
};
const previews = concepts.map(({id})=>{
  const width=id==="gulp"?440:660;
  const height=id==="ridge"||id==="stride"?440:660;
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" preserveAspectRatio="none" viewBox="0 0 100 100">'+outlines[id]+'</svg>';
  return {id,width,height,shape:"data:image/svg+xml,"+encodeURIComponent(svg)};
});

export function Picture({site, full=false, priority=false}: {site:Concept, full?:boolean, priority?:boolean}) {
  const source="/images/"+site.id;
  const small=source+"-sm.webp";
  const large=source+".webp";
  return <Photo key={source+full} site={site} full={full} priority={priority} initial={full?large:small} backup={full?small:large}/>;
}

function Photo({site,full,priority,initial,backup}:{site:Concept,full:boolean,priority:boolean,initial:string,backup:string}){
  const [src,setSrc]=useState(initial);
  const [ready,setReady]=useState(false);
  const photo=useRef<HTMLImageElement>(null);
  const {width,height,shape}=previews.find(preview=>preview.id===site.id)!;
  useLayoutEffect(()=>{
    const image=photo.current!;
    if(src===shape)return;
    let sweep:Animation|undefined;
    const reveal=()=>{
      const cold=Number(sweep?.currentTime)>120;
      sweep?.cancel();
      setReady(true);
      if(cold&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
        // Add to any colour correction and shadows already used by the mockup.
        image.animate({filter:["blur(2.5px)","blur(0px)"]},{duration:260,composite:"add",easing:"ease-out"});
      }
    };
    const retry=()=>{
      if(src===initial)setSrc(backup);
      else {setReady(true);setSrc(shape)}
    };
    if(image.complete){if(image.naturalWidth)reveal();else retry();return}
    if(image.animate&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
      sweep=image.animate({maskPosition:["100% 0%","0% 0%"]},{duration:1200,iterations:Infinity});
    }
    image.addEventListener("load",reveal);
    image.addEventListener("error",retry);
    return ()=>{
      sweep?.cancel();
      image.removeEventListener("load",reveal);
      image.removeEventListener("error",retry);
    };
  },[src,shape,initial,backup]);
  const imageProps = {
    src, className: "sample-image", width, height,
    loading: full || priority ? "eager" : "lazy", decoding: "async", fetchPriority: full || priority ? "high" : "low",
    draggable: false, "data-pending": !ready || undefined,
    style: ready ? undefined : { backgroundImage: 'url("' + (full && src === initial ? backup : shape) + '")' },
  } as const;
  if (!full && site.id === "croissant") return <picture>
    {src === initial && <source type="image/avif" media="(max-width: 740px)" srcSet="/images/croissant-mobile.avif"/>}
    <img ref={photo} {...imageProps} alt="" />
  </picture>;
  return <img ref={photo} {...imageProps} alt={full ? site.alt : ""} />;
}

export function MiniSite({site, full=false, priority=false}: {site: Concept, full?:boolean, priority?:boolean}) {
  const {id}=site;
  return <span className={"mini mini-"+id} aria-hidden="true">
    {id==="croissant" && <>
      <span className="mini-nav"><b>Crumb<span>.</span></b><span>Our menu　　About us　　Visit</span><ShoppingBag/></span>
      <span className="crumb-title">Good<br/>morning<span>!</span></span>
      <span className="crumb-sub">Small batches. Big butter energy.</span>
      <span className="faux-cta">Today’s menu</span>
      <Picture site={site} full={full} priority={priority}/><Rays className="crumb-rays"/><Spark className="crumb-spark"/>
    </>}
    {id==="stride" && <>
      <Picture site={site} full={full} priority={priority}/>
      <span className="mini-nav"><b><i/> STRIDE</b><span>Run club　　 Training　　 About</span><Menu/></span>
      <span className="stride-title">MOVE<br/>FASTER<span>.</span></span>
      <span className="faux-cta">Join the club</span>
      <span className="stride-slashes"><i/><i/><i/></span>
    </>}
    {id==="phones" && <>
      <span className="mini-nav"><b><AudioLines strokeWidth={2.8}/>mono</b><span>Headphones　　Speakers　　Studio</span><ShoppingBag/></span>
      <span className="phones-title">Pure<br/>sound.</span>
      <span className="phones-sub">Introducing Mono Air</span>
      <span className="faux-cta">Explore Air</span>
      <Picture site={site} full={full} priority={priority}/>
      <span className="phones-colours"><i/><i/><i/></span>
    </>}
    {id==="ridge" && <>
      <Picture site={site} full={full} priority={priority}/>
      <span className="mini-nav"><b><Mountain/>Offgrid</b><span>Stays　　 Experiences　　 About</span><Menu/></span>
      <span className="ridge-title">Get lost<br/>in nature.</span>
      <span className="faux-cta">Plan a stay</span>
    </>}
    {id==="gulp" && <>
      <span className="mini-nav"><b>Gulp!</b><span>Flavours　　Stockists　　Story</span><ShoppingBag/></span>
      <span className="gulp-title">MANGO<br/>MANIA</span>
      <span className="faux-cta">Get a pack</span>
      <Picture site={site} full={full} priority={priority}/><Spark className="gulp-spark"/><Spark className="gulp-spark2"/>
    </>}
  </span>
}

const radius=Math.floor(concepts.length/2);
const indexOf=(n:number)=>((n%concepts.length)+concepts.length)%concepts.length;
const wrap=(n:number)=>indexOf(n+radius)-radius;
const warm = (site: Concept) => {
  if (matchMedia("(hover: hover)").matches && !(navigator as Navigator & {connection?:{saveData:boolean}}).connection?.saveData) {
    const img = new Image();
    img.src="/images/"+site.id+".webp";
  }
};

type Gesture = {x:number,y:number,pointer:number,card:number,dx:number,along:boolean,time:number};
export function Work({preview}:{preview:(id:Example)=>void}) {
  // Keep the reel's position unbounded so each card travels just one slot.
  // A non-interactive copy beyond each edge meets the outgoing card as it wraps.
  const [center,setCenter]=useState(radius);
  const current=indexOf(center);
  const slots=[...concepts.map((_,i)=>wrap(i-current)),-radius-1,radius+1];
  const gesture=useRef<Gesture|null>(null);
  const moved = useRef(false);
  const cards = useRef<(HTMLButtonElement|null)[]>([]);
  const timer = useRef(0);
  useEffect(()=>()=>window.clearTimeout(timer.current),[]);

  function start(e:ReactPointerEvent<HTMLDivElement>){
    if(!e.isPrimary || e.button!==0) return;
    moved.current=false;
    gesture.current={x:e.clientX,y:e.clientY,pointer:e.pointerId,card:cards.current[0]!.offsetWidth,dx:0,along:false,time:e.timeStamp};
  }
  function move(e:ReactPointerEvent<HTMLDivElement>){
    const g=gesture.current;
    if (!g || g.pointer!==e.pointerId) return;
    const dx=e.clientX-g.x;
    if(!g.along){
      if(Math.abs(dx)<6) return;
      if(Math.abs(e.clientY-g.y)>Math.abs(dx)){gesture.current=null;return}
      e.currentTarget.setPointerCapture(g.pointer);
      g.along=true;
      moved.current=true;
      e.currentTarget.dataset.drag="true";
    }
    g.dx=dx;
    const slide=Math.tanh(dx/g.card)*g.card;
    e.currentTarget.style.setProperty("--drag",slide+"px");
    e.currentTarget.style.setProperty("--tilt",Math.max(-3,Math.min(3,dx*.009))+"deg");
  }
  function end(e:ReactPointerEvent<HTMLDivElement>){
    const g=gesture.current;
    // Transferring implicit touch capture from a card to the stage also emits this event.
    if(e.type==="lostpointercapture"&&e.target!==e.currentTarget)return;
    if(!g||g.pointer!==e.pointerId) return;
    gesture.current=null;
    if(!g.along)return;
    e.currentTarget.dataset.drag="false";
    e.currentTarget.style.setProperty("--drag","0px");
    e.currentTarget.style.setProperty("--tilt","0deg");
    if(e.type==="pointerup"&&(Math.abs(g.dx)>g.card*.16||Math.abs(g.dx)/Math.max(1,e.timeStamp-g.time)>.35)) {
      setCenter(c=>c-Math.sign(g.dx));
    }
    window.clearTimeout(timer.current);
    timer.current=window.setTimeout(()=>{ moved.current=false },100);
  }
  function change(dir:number,focus=false){
    const next=center+dir;
    setCenter(next);
    if(focus)cards.current[indexOf(next)]?.focus({preventScroll:true});
  }
  return <section className="work" id="work" aria-labelledby="samples" aria-roledescription="carousel">
    <h2 id="samples" className="sr-only">Interactive website concepts</h2>
    <div className="work-stage" onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}
      onKeyDown={e=>{if(["ArrowRight","ArrowLeft"].includes(e.key)) {e.preventDefault();change(e.key==="ArrowRight"?1:-1, true)}}}>
      {slots.map(pos=>{
        const slot=center+pos;
        const i=indexOf(slot);
        const site=concepts[i];
        const buffer=Math.abs(pos)>radius;
        return <button key={slot} className={buffer?"work-buffer":"work-card"} data-pos={pos}
          inert={buffer} aria-hidden={buffer||undefined} tabIndex={buffer?-1:undefined}
          ref={buffer?undefined:el=>{cards.current[i]=el}}
          style={{"--pos":pos, "--pos2":pos*pos} as CSSProperties}
          onFocus={e=>{if(e.target.matches(":focus-visible")){setCenter(slot);warm(site)}}}
          onPointerEnter={()=>warm(site)}
          onClick={e=>{if (moved.current&&e.detail!==0)return;preview(site.id)}}>
          <span className="work-sheet">
            <MiniSite site={site}/>
            <span className="open-work"><Plus size={18} aria-hidden="true"/> Try it<span className="sr-only"> – {site.name}, {site.kind} concept</span></span>
          </span>
        </button>
      })}
    </div>
    <div className="work-controls wrap">
      <span className="hint"><Hand size={18} aria-hidden="true"/> <span className="hint-desktop">Drag to explore · Click a concept to try it</span><span className="hint-mobile">Swipe · Tap to try</span></span>
      <Link className="client-link" href="/portfolio">
        <span className="client-stack" aria-hidden="true"><i/><i/><i/></span>
        See client work <ArrowRight size={19} aria-hidden="true"/>
      </Link>
      <div className="pager">
        <button aria-label="Previous concept" onClick={()=>change(-1)}><ChevronLeft/></button>
        <div className="work-dots" aria-hidden="true">{concepts.map((site,i)=><i key={site.id} className={current===i?"current":""}/>)}</div>
        <span className="sr-only" aria-live="polite">{concepts[current].name} is in the centre</span>
        <button aria-label="Next concept" onClick={()=>change(1)}><ChevronRight/></button>
      </div>
    </div>
  </section>
}
