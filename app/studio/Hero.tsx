"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent as ReactPointerEvent, type MouseEvent } from "react";
import { Eye, Gamepad2, Menu, MessageCircle, Moon, Sun, X } from "lucide-react";
import { Logo, Rays, Spark } from "./marks";
import {GhostPhoto} from "./GhostPhoto";
import {Artboard} from "./Artboard";
import type {Direction} from "./data";
import type { StartBrief } from "./data";

const links = [["portfolio","Portfolio"],["pricing","Pricing"],["businesses","Industries"],["playground","Playground"],["faq","FAQ"]];

function observeTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

export function ThemeSwitch() {
  const dark = useSyncExternalStore(observeTheme, () => document.documentElement.dataset.theme === "night", () => false);

  function switchTheme(event: MouseEvent<HTMLButtonElement>) {
    const root = document.documentElement;
    const night = root.dataset.theme !== "night";
    const swap = () => {
      root.dataset.theme = night ? "night" : "day";
      try {localStorage.setItem("ghostmade-theme", root.dataset.theme)} catch {}
    };
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      swap();
      return;
    }
    const {left, width, top, height} = event.currentTarget.getBoundingClientRect();
    const x = left + width/2, y = top + height/2;
    const reach = Math.hypot(Math.max(x,innerWidth-x), Math.max(y,innerHeight-y));
    const transition = document.startViewTransition(swap);
    transition.ready.then(() => {
      const origin = " at "+x+"px "+y+"px)";
      root.animate({clipPath:["circle(0px"+origin, "circle("+reach+"px"+origin]}, {
        duration:620, easing:"cubic-bezier(.22,.68,.21,1)", pseudoElement:"::view-transition-new(root)"
      });
    }).catch(()=>{});
  }

  return <button onClick={switchTheme} className="theme" aria-label={dark?"Switch to light mode":"Switch to dark mode"}>
    <Moon aria-hidden="true" className="moon"/><Sun aria-hidden="true" className="sun"/>
  </button>
}

export function Header({ start, saved, portfolio = false }: { start: StartBrief, saved:number, portfolio?:boolean }) {
  const [expanded, setExpanded] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!expanded) return;
    header.current?.querySelector<HTMLAnchorElement>(".main-nav a")?.focus({preventScroll:true});
    const close = (e: Event) => {
      if (!header.current?.contains(e.target as Node)) setExpanded(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key==="Escape") { setExpanded(false); toggle.current?.focus() }
    };
    const wide = matchMedia("(min-width: 901px)");
    const onChange = () => setExpanded(false);
    wide.addEventListener("change", onChange);
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    document.addEventListener("keydown", escape);
    return () => {
      wide.removeEventListener("change",onChange);
      document.removeEventListener("pointerdown",close);
      document.removeEventListener("focusin",close);
      document.removeEventListener("keydown",escape);
    };
  }, [expanded]);

  return <header className="site-header" ref={header}>
    <div onClick={()=>setExpanded(false)}><Logo href={portfolio ? "/" : "#top"}/></div>
    <nav className={expanded?"main-nav open":"main-nav"} id="site-links" aria-label="Main">
      {links.map(([url, label]) => <a key={url} href={url==="portfolio" ? "/portfolio" : (portfolio ? "/#" : "#")+url}
        aria-current={portfolio && url==="portfolio" ? "page" : undefined} onClick={()=>setExpanded(false)}>
        {label}{url==="playground" && <Gamepad2 aria-hidden="true" strokeWidth={2.25} size={20}/>}
      </a>)}
    </nav>
    <div className="header-tools">
      <ThemeSwitch/>
      <button className="button ink header-action" onClick={()=>{setExpanded(false); start()}}>
        {saved ? <>My brief <b className="brief-count">{saved}</b></> : <>Start a project <MessageCircle size={18} strokeWidth={2} aria-hidden="true"/></>}
      </button>
      <button className="mobile-menu" ref={toggle} aria-expanded={expanded} aria-label={expanded?"Close menu":"Open menu"} aria-controls="site-links" onClick={()=>setExpanded(!expanded)}>
        {expanded ? <X/> : <Menu/>}
      </button>
    </div>
  </header>
}

const messages = [
  "Boo! That’s my whole pitch.",
  "I work the graveyard shift.",
  "I’m on a cloud plan.",
  "You’re my favourite human so far.",
  "My code has a life of its own.",
  "I haunt broken links.",
  "I put the boo in booting up.",
  "I ghost bugs, never clients.",
];
type Drag = {keys:HTMLButtonElement[], target?:HTMLButtonElement,pointer:number, x:number, y:number, time:number, dx:number, dy:number, speed:number};

export function Mascot({pixel=false}:{pixel?:boolean}) {
  const button = useRef<HTMLButtonElement>(null);
  const drag = useRef<Drag|null>(null);
  const animation = useRef<number>(0);
  const lastIndex = useRef(0);
  const hide = useRef<number>(0);
  const [talk, setTalk] = useState("");

  useEffect(()=>()=>{ cancelAnimationFrame(animation.current); window.clearTimeout(hide.current) },[]);

  function say() {
    setTalk(messages[lastIndex.current++ % messages.length]);
    window.clearTimeout(hide.current);
    hide.current = window.setTimeout(()=>setTalk(""), 2700);
  }
  function apply(x: number, y: number, angle:number, scale=1) {
    if (!button.current) return;
    button.current.style.transform = "translate3d("+x+"px,"+y+"px,0) rotate("+angle+"deg) scale("+scale+")";
    const parent = button.current.parentElement!;
    parent.style.setProperty("--shadow-slide", (x*.57)+"px");
    parent.style.setProperty("--shadow-scale", String(Math.max(.35,1+y*.002)));
  }
  function grab(e: ReactPointerEvent<HTMLButtonElement>) {
    if (!e.isPrimary || e.button!==0) return;
    cancelAnimationFrame(animation.current);
    setTalk("");
    e.currentTarget.setPointerCapture(e.pointerId);
    const keys=Array.from(e.currentTarget.closest(".showroom")?.querySelectorAll<HTMLButtonElement>(".style-rack button")||[]);
    drag.current = {keys,pointer:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,dx:0,dy:0,speed:0};
    apply(0,0,0,1.03);
  }
  function move(e: ReactPointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d || e.pointerId !== d.pointer) return;
    const max = e.currentTarget.clientWidth * 1.67;
    if(d.keys.length && Math.hypot(e.clientX-d.x,e.clientY-d.y)>6){
      e.currentTarget.parentElement?.setAttribute("data-dragging","");
      const next=d.keys.find(key=>{
        const r=key.getBoundingClientRect();
        return e.clientX>=r.left-1&&e.clientX<=r.right+1&&e.clientY>=r.top-1&&e.clientY<=r.bottom+1;
      });
      if(d.target!==next){
        d.target?.removeAttribute("data-target");
        next?.setAttribute("data-target","");
        d.target=next;
      }
    }
    const x = Math.max(-max,Math.min(e.clientX - d.x, max));
    const v = (x-d.dx)/Math.max(8,e.timeStamp-d.time);
    d.speed = d.speed*.7 + v*.3;
    d.time = e.timeStamp;
    d.dx = x;
    d.dy = Math.max(-max,Math.min(e.clientY - d.y, max));
    apply(d.dx,d.dy, Math.max(-22,Math.min(22,d.speed*11 + d.dx/23)),1.03);
  }
  function release(e: ReactPointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d || d.pointer!==e.pointerId) return;
    drag.current = null;
    e.currentTarget.parentElement?.removeAttribute("data-dragging");
    d.target?.removeAttribute("data-target");
    if(e.type==="pointerup")d.target?.click();
    const tap = Math.hypot(d.dx,d.dy) < 6;
    if (tap && e.type === "pointerup") say();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { apply(0,0,0); return }
    let x=d.dx, y=d.dy, vx=d.speed*10, vy=tap?-14:0;
    let prev = performance.now();
    function spring(t:number) {
      const dt = Math.min((t - prev)/16.667, 2);
      prev = t;
      vx=(vx - x*.112*dt)*Math.pow(.78,dt);
      vy=(vy - y*.112*dt)*Math.pow(.78,dt);
      x+=vx*dt; y+=vy*dt;
      apply(x,y,x/22 + vx*.18);
      if (Math.abs(x)+Math.abs(y)+Math.abs(vx)+Math.abs(vy)<.4) apply(0,0,0);
      else animation.current=requestAnimationFrame(spring);
    }
    animation.current=requestAnimationFrame(spring);
  }

  return <div className="mascot">
    <Rays className="ghost-rays"/>
    <Spark className="spark-a"/>
    <Spark className="spark-b"/>
    <div className="annotation" aria-hidden="true">drag me!
      <svg viewBox="0 0 108 70" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M97 5c7 26-32 30-38 18-7-15 21-17 17 4-4 23-35 33-65 24"/>
        <path d="M24 43c-4 4-9 5-17 7 7 4 10 9 13 15"/>
      </svg>
    </div>
    <div className="ghost-shadow"/>
    <button ref={button} className="floater" aria-label="Say hello to the studio ghost. You can drag it too."
      onPointerDown={grab} onPointerMove={move} onPointerUp={release} onPointerCancel={release}
      onLostPointerCapture={release} onClick={e=>{if(e.detail===0) say()}}>
      <GhostPhoto/>
      {pixel&&<PixelGhost/>}
    </button>
    <div aria-live="polite">{talk && <span className="ghost-bubble" key={talk}>{talk}</span>}</div>
  </div>
}

function PixelGhost(){
  const pixel=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const el=pixel.current!;
    const ghost=el.parentElement!.querySelector("img")!;
    const ctx=el.getContext("2d",{willReadFrequently:true});
    function paint(){
      if(!ctx||!ghost.naturalWidth)return;
      const n=el.width;
      ctx.imageSmoothingQuality="high";
      ctx.drawImage(ghost,0,0,n,n);
      const image=ctx.getImageData(0,0,n,n);
      const {data}=image;
      const palette=[[33,26,59],[67,59,91],[105,92,136],[144,132,174],[173,164,206],[207,201,231],[235,230,250],[255,250,247]];
      for(let i=0;i<data.length;i+=4){
        const red=data[i],g=data[i+1],b=data[i+2];
        data[i+3]=data[i+3]>96?255:0;
        if(!data[i+3])continue;
        const colour=red-g>52?(g>165?[255,215,44]:g>97?[255,123,49]:red>193?[248,74,24]:[153,40,47]):
         palette[Math.max(0,Math.min(palette.length-1,Math.round((red+g+b)/81-1.96)))];
        data.set(colour,i);
      }
      ctx.putImageData(image,0,0);
      el.dataset.ready="true";
    }
    if(ghost.complete)paint();
    else ghost.addEventListener("load",paint);
    return ()=>ghost.removeEventListener("load",paint)
  },[]);
  return <canvas width={68} height={68} ref={pixel} className="pixel-ghost" aria-hidden="true"/>
}

export function Hero({start,like}:{start:StartBrief,like:(style:Direction)=>void}) {
  const [look,setLook]=useState<Direction>("pop");
  return <section className="showroom" data-look={look} aria-labelledby="intro">
    <div className="poster-wrap">
    <Artboard look={look} choose={next=>{like(next);setLook(next)}}><Mascot pixel={look==="arcade"}/></Artboard>
    <div className="hero-copy">
      <p>A custom 1–4 page business website.<br/> See it first. Pay only if you love it.</p>
      <div className="hero-buttons">
        <button className="button orange" onClick={()=>start("website")}>
          <Eye className="eye" size={22} aria-hidden="true" />Get a free preview
        </button>
        <a href="#pricing" className="text-link">View pricing</a>
      </div>
    </div>
    </div>
  </section>
}
