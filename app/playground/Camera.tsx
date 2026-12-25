"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Combine, Plus, UnfoldHorizontal, X } from "lucide-react";
import { OrthographicCamera, SRGBColorSpace, Vector3, WebGLRenderer } from "three";
import { constructCamera } from "./cameraModel";

const labels=["Body","Sensor","Iris","Barrel","Lens"];
const notes=[
  "The shell holds the controls and keeps the sensor aligned with the lens.",
  "The sensor turns light into an electrical signal for each pixel.",
  "Overlapping blades control how much light reaches the sensor.",
  "The focus ring moves glass elements inside the barrel.",
  "Curved glass bends incoming light to form a sharp image.",
];
const pointers=[[-.72,1.29,0],[0,-.53,.082],[0,.78,0],[0,-.96,.64],[0,.93,.3]];
const detailSize=[5.15,2.05,2.12,2.93,2.65];

function Drawing({amount, focus}:{amount:number;focus:number}){
  const views=["0 0 660 360","0 54 253 202","215 113 109 94","302 94 108 131","378 93 166 169","518 93 155 190"];
  return <svg className="cam-drawing" viewBox={views[focus+1]} aria-hidden="true">
    <defs>
      <linearGradient id="steel"><stop stopColor="#fefefe"/><stop offset=".5" stopColor="#a9b1bd"/><stop offset="1" stopColor="#eeeeef"/></linearGradient>
      <linearGradient id="optic" x2=".8" y2=".85"><stop stopColor="#100922"/><stop offset=".4" stopColor="#533298"/><stop offset=".65" stopColor="#1c6176"/><stop offset="1" stopColor="#1c1a25"/></linearGradient>
    </defs>
    <g transform={"translate("+(196-amount*1.94)+" 80)"} stroke="#1a181c" strokeWidth="4" fill="url(#steel)">
      <g visibility={focus<0||focus===0?"visible":"hidden"}>
      <rect x="1" width="248" height="159" rx="20"/>
      <rect y="35" width="249" height="116" rx="9" fill="#3c393d"/>
      <path d="M10 43V19q1-10 12-10h36v27H10Z" fill="#fff"/>
      <rect x="13" y="-14" width="42" height="12" rx="5" fill="#ff6430"/>
      <circle cx="168" cy="93" r="63"/><circle cx="168" cy="93" r="51" fill="#15151a"/>
      </g>
      <g visibility={focus<0||focus===1?"visible":"hidden"} transform={"translate("+amount*.98+" "+amount*.16+")"}>
        <rect x="131" y="61" width="77" height="60" rx="6" fill="#36353c"/>
        <rect x="141" y="70" width="57" height="42" rx="3" fill="url(#optic)"/>
      </g>
      <g visibility={focus<0||focus===2?"visible":"hidden"} transform={"translate("+(170+amount*1.79)+" "+(91+amount*.23)+")"}>
        <ellipse rx="37" ry="52"/><ellipse rx="31" ry="46" fill="#343343"/>
        {Array.from({length:9},(_,i)=><path key={i} d="M0 -43Q22 -28 12 -4" transform={`scale(.7 1) rotate(${i*40})`} fill="none" stroke="#9999aa" strokeWidth="2"/>)}
        <ellipse rx="10" ry="15" fill="#0b0b11"/>
      </g>
      <g visibility={focus<0||focus===3?"visible":"hidden"} transform={"translate("+amount*2.74+" "+amount*.32+")"}>
        <rect x="128" y="27" width="85" height="128" rx="24" fill="#393839"/>
        <ellipse cx="197" cy="91" rx="41" ry="65" fill="#16151c"/>
        <ellipse cx="199" cy="91" rx="31" ry="55" fill="url(#optic)"/>
      </g>
      <g visibility={focus<0||focus===4?"visible":"hidden"} transform={"translate("+amount*3.88+" "+amount*.43+")"}>
        <ellipse cx="207" cy="91" rx="46" ry="68"/><ellipse cx="207" cy="91" rx="38" ry="60" fill="#15141d"/>
        <ellipse cx="207" cy="91" rx="29" ry="48" fill="url(#optic)"/><ellipse cx="218" cy="67" rx="6" ry="11" stroke="none" fill="white"/>
      </g>
    </g>
  </svg>
}

export default function Camera(){
  const canvas=useRef<HTMLCanvasElement>(null);
  const box=useRef<HTMLDivElement>(null);
  const redraw=useRef(()=>{});
  const pose=useRef({open:1,focus:-1,yaw:0,pitch:0});
  const [focus,setFocus]=useState(-1);
  const previousPart=useRef(-1);
  const back=useRef<HTMLButtonElement>(null);
  const [value,setValue]=useState(100);
  const [fallback,setFallback]=useState(true);
  const gesture=useRef<{x:number,y:number,v:number,id:number,yaw:number,pitch:number}|null>(null);
  useLayoutEffect(()=>{
    if(focus===-1 && previousPart.current!==-1){
      box.current?.querySelectorAll<HTMLButtonElement>(".part-name")[previousPart.current]?.focus({preventScroll:true});
    }else if(focus!==-1 && previousPart.current===-1){
      back.current?.focus({preventScroll:true});
    }
    previousPart.current=focus;
  },[focus]);
  useEffect(()=>{
    const el=canvas.current!;
    const region=box.current!;
    const reduce=matchMedia("(prefers-reduced-motion: reduce)");
    const tags=Array.from(region.querySelectorAll<HTMLElement>(".part-name"));
    const ctx=el.getContext("webgl2",{antialias:true,alpha:true});
    if(!ctx)return;
    let renderer:WebGLRenderer|undefined;
    let model:ReturnType<typeof constructCamera>|undefined;
    try{
      renderer=new WebGLRenderer({canvas:el,context:ctx,alpha:true,antialias:true});
      renderer.outputColorSpace=SRGBColorSpace;
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));
      model=constructCamera(renderer);
    } catch {
      renderer?.dispose();
      return;
    }
    const camera=new OrthographicCamera(-4,4,3,-3,.1,64);
    camera.position.set(0,0,16);
    camera.lookAt(0,0,0);
    camera.updateMatrixWorld();
    const point=new Vector3();
    let frame=0,previous=0,turn=0,tilt=0,now=reduce.matches?1:0,ready=false;
    let w=0,h=0,visible=true;
    function draw(time:number){
      frame=0;
      if(!model||!renderer||!visible||!h||!w)return;
      const dt=Math.min(2,Math.max(.5,(time-previous)/16.67));
      previous=time;
      const {open:target, focus:part, yaw, pitch}=pose.current;
      now=reduce.matches?target:now+(target-now)*(1-Math.pow(.916,dt));
      turn=reduce.matches?yaw:turn+(yaw-turn)*.24*dt;
      tilt=reduce.matches?pitch:tilt+(pitch-tilt)*.24*dt;
      if(Math.abs(target-now)<.001)now=target;
      const spread=now*now*(3-2*now);
      const span=part>=0
        ? Math.max(detailSize[part],(part===0?4.1:detailSize[part])*w/h)
        : Math.max(5.55+4.12*spread,(4.5+1.17*spread)*w/h);
      camera.left=-(camera.right=span/2);
      camera.bottom=-(camera.top=span/2*h/w);
      camera.updateProjectionMatrix();
      model.pose(now,turn,part,tilt);
      renderer.render(model.world,camera);
      if(!ready){ready=true;setFallback(false)}
      tags.forEach((tag,i)=>{
        if(part>=0)return;
        tag.style.opacity=String(Math.max(0,(now-.72)/.28));
        if(now<.72)return;
        const [x,y,z]=pointers[i];
        point.set(x,y,z).applyMatrix4(model!.parts[i].matrixWorld).project(camera);
        const left=(point.x+1)*.5*w;
        const top=(1-point.y)*.5*h;
        const margin=7;
        const length=i%2 ? h-top-margin : top-margin;
        const inset=tag.offsetWidth/2+2;
        tag.style.left=Math.min(w-inset,Math.max(inset,left))+"px";
        tag.style.setProperty("--stem",Math.max(4,length-tag.offsetHeight)+"px");
      });
      if(target!==now||Math.abs(turn-yaw)>.002||Math.abs(tilt-pitch)>.002)schedule();
    }
    function schedule(){
      if(!frame&&visible)frame=requestAnimationFrame(draw);
    }
    const resize=new ResizeObserver(([entry])=>{
      const {width,height}=entry.contentRect;
      w=width;h=height;
      renderer?.setSize(width,height,false);schedule();
    });
    const viewport=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(visible)schedule();
    });
    function follow(e:PointerEvent){
      if(e.pointerType==="touch"||e.buttons||reduce.matches||pose.current.focus>=0)return;
      if((e.target as Element).closest("button"))return;
      pose.current.yaw=((e.clientX-region.getBoundingClientRect().left)/w-.5)*.15;schedule();
    }
    const center=()=>{if(pose.current.focus<0){pose.current.yaw=0;schedule()}};
    const loss=()=>{visible=false;setFallback(true)};
    region.addEventListener("pointermove",follow);
    region.addEventListener("pointerleave",center);
    el.addEventListener("webglcontextlost",loss);
    resize.observe(region);
    viewport.observe(region);
    redraw.current=schedule;
    return ()=>{
      cancelAnimationFrame(frame);
      resize.disconnect();viewport.disconnect();
      region.removeEventListener("pointermove",follow);
      region.removeEventListener("pointerleave",center);
      el.removeEventListener("webglcontextlost",loss);
      model?.dispose();
      renderer?.dispose();
      redraw.current=()=>{};
    };
  },[]);
  function update(n:number){
    setValue(n);
    pose.current.open=n/100;
    redraw.current();
  }
  function inspect(part:number) {
    setFocus(part);
    pose.current={open:1,focus:part,yaw:0,pitch:0};
    setValue(100);
    gesture.current=null;
    redraw.current();
  }
  const inspecting=focus>=0;
  function rotate(dx:number,dy:number){
    pose.current.yaw=dx;
    pose.current.pitch=Math.max(-.9,Math.min(.9,dy));
    redraw.current();
  }
  return <div className="camera-demo" data-detail={inspecting} data-drawing={fallback}
    onKeyDown={event=>{
      if(event.key==="Escape" && inspecting)inspect(-1);
    }}>
    <div className="camera-window" ref={box}
      onPointerDown={e=>{
        if(!e.isPrimary || e.button!==0 || (e.target as Element).closest("button"))return;
        gesture.current={x:e.clientX,y:e.clientY,v:value,id:e.pointerId,yaw:pose.current.yaw,pitch:pose.current.pitch};
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={e=>{
        const g=gesture.current;
        if(!g||g.id!==e.pointerId) return;
        const dx=(e.clientX-g.x)/e.currentTarget.clientWidth;
        if(inspecting)rotate(g.yaw+dx*4.4,g.pitch+(e.clientY-g.y)/e.currentTarget.clientHeight*2.2);
        else update(Math.round(Math.min(100,Math.max(0,g.v+dx*185))));
      }}
      onLostPointerCapture={()=>gesture.current=null}>
      <canvas ref={canvas} hidden={fallback} role="img" aria-label={inspecting ? labels[focus]+" close-up" : "Camera with five separable parts"} />
      {fallback&&<Drawing amount={value} focus={focus}/>}
      {labels.map((label,i)=><button type="button" className="part-name" key={label}
        hidden={inspecting || value<73} onClick={()=>inspect(i)} aria-label={"Inspect "+label.toLowerCase()}>
        {label}<Plus size={13} aria-hidden="true" />
      </button>)}
    </div>
    {inspecting ? <div className="camera-inspect">
      <div className="camera-info" aria-live="polite">
        <strong>{labels[focus]}</strong> {notes[focus]}
      </div>
      <div className="camera-tools">
        <button className="stage-action" aria-label="Previous part" onClick={()=>inspect((focus+labels.length-1)%labels.length)}><ArrowLeft size={18}/></button>
        <button className="stage-action" ref={back} onClick={()=>inspect(-1)}><X size={17}/>All parts</button>
        <button className="stage-action" aria-label="Next part" onClick={()=>inspect((focus+1)%labels.length)}><ArrowRight size={18}/></button>
      </div>
      {!fallback&&<button className="turn-part" onClick={()=>rotate(pose.current.yaw+Math.PI/4,0)}>Rotate</button>}
    </div> : <div className="camera-tools">
      <input type="range" aria-label="Camera separation" min={0} max={100} value={value}
        aria-valuetext={value===100?"Fully separated":value===0?"Assembled":value+"% separated"}
        onChange={e=>update(e.target.valueAsNumber)}/>
      <button className="stage-action" onClick={()=>update(value>50?0:100)}>
        {value>50?<><Combine size={17}/>Assemble</>:<><UnfoldHorizontal size={17}/>Pull apart</>}
      </button>
    </div>}
  </div>
}
