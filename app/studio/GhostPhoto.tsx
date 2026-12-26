"use client";
import {useLayoutEffect, useRef, useState, type ComponentProps} from "react";

// The hero and the particle poster share a resource at every viewport size.
export function GhostPortrait(props: ComponentProps<"img">) {
  return <picture className="ghost-portrait">
    <source type="image/avif" media="(max-width: 740px)" srcSet="/images/ghost-mobile.avif" />
    <img width="1080" height="1080" draggable={false} alt="" {...props}
      src="/images/ghost.webp" srcSet="/images/ghost-sm.webp 720w, /images/ghost.webp 1080w"
      sizes="(max-width: 740px) min(54vw, 275px), (max-width: 1500px) 31vw, 460px"/>
  </picture>
}

// Keep a cached mascot immediately visible. For a slow response, let the
// shimmer's leading edge become the image mask after the browser has decoded it.
export function GhostPhoto(){
  const image=useRef<HTMLImageElement>(null);
  const [phase,setPhase]=useState<"initial"|"waiting"|"reveal"|"done"|"offline">("initial");
  useLayoutEffect(()=>{
    const el=image.current!;
    let active=true,frame=0;
    const start=performance.now();
    function offline(){
      if(active)setPhase("offline");
    }
    async function loaded(){
      await el.decode?.().catch(()=>{});
      if(!active)return;
      if(!el.naturalWidth){offline();return}
      if(matchMedia("(prefers-reduced-motion: reduce)").matches||performance.now()-start<115){
        setPhase("done");return
      }
      setPhase("reveal");
      const time=performance.now();
      function reveal(now:number){
        const t=Math.max(0,Math.min(1,(now-time)/490));
        el.closest<HTMLElement>(".floater")?.style.setProperty("--arrival",(t*(2-t)*128-14)+"%");
        if(t<1)frame=requestAnimationFrame(reveal);
        else if(active)setPhase("done");
      }
      frame=requestAnimationFrame(reveal);
    }
    if(el.complete)setPhase(el.naturalWidth?"done":"offline");
    else{
      setPhase("waiting");
      el.addEventListener("load",loaded,{once:true});el.addEventListener("error",offline,{once:true})
    }
    return ()=>{
      active=false;cancelAnimationFrame(frame);
      el.removeEventListener("load",loaded);el.removeEventListener("error",offline);
    }
  },[]);
  return <>
    <GhostPortrait ref={image} className="hero-ghost" data-loading={phase} fetchPriority="high"/>
    {phase!=="done"&&<svg className="ghost-shell" aria-hidden="true" viewBox="0 0 500 500">
      <path d="M122 248Q115 48 272 48T428 196Q432 278 474 289Q486 337 439 341Q421 401 383 381Q339 451 287 409Q238 453 180 404L119 330Z" fill="#e4dfd5"/>
      <g fill="#ffc4a7" stroke="#ffc4a7">
        <path d="M102 210C94-28 443-57 435 171" fill="none" strokeWidth="20"/>
        <ellipse cx="410" cy="178" rx="54" ry="73"/>
        <ellipse cx="99" cy="200" rx="36" ry="56"/>
      </g>
      <g fill="#b1a99d"><rect x="169" y="175" rx="13" width="23" height="59"/><rect x="250" y="165" rx="13" width="23" height="59"/>
        <path d="M209 217q7 19 21 0" stroke="#b1a99d" strokeWidth="8" fill="none" strokeLinecap="round"/></g>
      <path fill="#c0bcb6" d="M15 260Q9 241 31 243L221 258Q241 259 247 275L284 387Q290 409 269 409L61 397Q46 396 41 376Z"/>
      <ellipse cx="82" cy="316" rx="29" ry="37" fill="#f7e6af" transform="rotate(-28 82 316)"/>
    </svg>}
  </>
}
