"use client";

import { useEffect, useRef, useState } from "react";
import { Combine, UnfoldHorizontal } from "lucide-react";
import { OrthographicCamera, SRGBColorSpace, Vector3, WebGLRenderer } from "three";
import { constructCamera } from "./cameraModel";

const labels=["Body","Sensor","Barrel","Lens"];
const pointers=[[-1.16,.92,0],[0,-.42,.082],[0,.86,.63],[0,-.78,.3]];

function Drawing({amount}:{amount:number}){
  return <svg className="cam-drawing" viewBox="0 0 660 360" aria-hidden="true">
    <defs>
      <linearGradient id="steel"><stop stopColor="#fefefe"/><stop offset=".5" stopColor="#a9b1bd"/><stop offset="1" stopColor="#eeeeef"/></linearGradient>
      <linearGradient id="optic" x2=".8" y2=".85"><stop stopColor="#100922"/><stop offset=".4" stopColor="#533298"/><stop offset=".65" stopColor="#1c6176"/><stop offset="1" stopColor="#1c1a25"/></linearGradient>
    </defs>
    <g transform={"translate("+(196-amount*1.42)+" 80)"} stroke="#1a181c" strokeWidth="4" fill="url(#steel)">
      <rect x="1" width="248" height="159" rx="20"/>
      <rect y="35" width="249" height="116" rx="9" fill="#3c393d"/>
      <path d="M10 43V19q1-10 12-10h36v27H10Z" fill="#fff"/>
      <rect x="13" y="-14" width="42" height="12" rx="5" fill="#ff6430"/>
      <circle cx="168" cy="93" r="63"/><circle cx="168" cy="93" r="51" fill="#15151a"/>
      <g transform={"translate("+amount*.98+" "+amount*.26+")"}>
        <rect x="131" y="61" width="77" height="60" rx="6" fill="#36353c"/>
        <rect x="141" y="70" width="57" height="42" rx="3" fill="url(#optic)"/>
      </g>
      <g transform={"translate("+amount*2.16+" "+amount*.4+")"}>
        <rect x="128" y="27" width="85" height="128" rx="24" fill="#393839"/>
        <ellipse cx="197" cy="91" rx="41" ry="65" fill="#16151c"/>
        <ellipse cx="199" cy="91" rx="31" ry="55" fill="url(#optic)"/>
      </g>
      <g transform={"translate("+amount*3.28+" "+amount*.52+")"}>
        <ellipse cx="207" cy="91" rx="46" ry="68"/><ellipse cx="207" cy="91" rx="38" ry="60" fill="#15141d"/>
        <ellipse cx="207" cy="91" rx="29" ry="48" fill="url(#optic)"/><ellipse cx="218" cy="67" rx="6" ry="11" stroke="none" fill="white"/>
      </g>
    </g>
    {amount>66&&<g fontSize="21" textAnchor="middle" fontWeight="650">{labels.map((label,i)=>
      <text key={label} x={[137,323,450,586][i]} y={i%2?333:48}>{label}</text>
    )}</g>}
  </svg>
}

export default function Camera(){
  const canvas=useRef<HTMLCanvasElement>(null);
  const box=useRef<HTMLDivElement>(null);
  const move=useRef<(v:number)=>void>(()=>{});
  const [value,setValue]=useState(100);
  const [fallback,setFallback]=useState(false);
  const gesture=useRef<{x:number,v:number,id:number}|null>(null);
  useEffect(()=>{
    const el=canvas.current!;
    const region=box.current!;
    const reduce=matchMedia("(prefers-reduced-motion: reduce)");
    const tags=Array.from(region.querySelectorAll<HTMLElement>(".part-name"));
    const ctx=el.getContext("webgl2",{antialias:true,alpha:true});
    if(!ctx){setFallback(true);return}
    let renderer:WebGLRenderer|undefined;
    let model:ReturnType<typeof constructCamera>|undefined;
    try{
      renderer=new WebGLRenderer({canvas:el,context:ctx,alpha:true,antialias:true});
      renderer.outputColorSpace=SRGBColorSpace;
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));
      model=constructCamera(renderer);
    } catch {
      renderer?.dispose();
      setFallback(true);
      return;
    }
    const camera=new OrthographicCamera(-4,4,3,-3,.1,64);
    camera.position.set(0,0,16);
    camera.lookAt(0,0,0);
    camera.updateMatrixWorld();
    const point=new Vector3();
    let frame=0,previous=0,turn=0,yaw=0,target=1,now=reduce.matches?1:0;
    let w=0,h=0,visible=true;
    function draw(time:number){
      frame=0;
      if(!model||!renderer||!visible||!h||!w)return;
      const dt=Math.min(2,Math.max(.5,(time-previous)/16.67));
      previous=time;
      now=reduce.matches?target:now+(target-now)*(1-Math.pow(.916,dt));
      turn=reduce.matches?0:turn+(yaw-turn)*.116*dt;
      if(Math.abs(target-now)<.001)now=target;
      const span=Math.max(5.6+3.45*now,(4.5+now*1.85)*w/h);
      camera.left=-(camera.right=span/2);
      camera.bottom=-(camera.top=span/2*h/w);
      camera.updateProjectionMatrix();
      model.pose(now,turn);
      renderer.render(model.world,camera);
      tags.forEach((tag,i)=>{
        tag.style.opacity=String(Math.max(0,(now-.65)/.35));
        if(now<.65)return;
        const [x,y,z]=pointers[i];
        point.set(x,y,z).applyMatrix4(model!.parts[i].matrixWorld).project(camera);
        const left=(point.x+1)*.5*w;
        const top=(1-point.y)*.5*h;
        const margin=10;
        const length=i%2 ? h-top-margin : top-margin;
        tag.style.left=Math.min(w-31,Math.max(31,left))+"px";
        tag.style.setProperty("--stem",Math.max(6,length-tag.offsetHeight)+"px");
      });
      if(target!==now||(!reduce.matches&&Math.abs(turn-yaw)>.002))schedule();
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
      if(e.pointerType==="touch"||e.buttons)return;
      yaw=((e.clientX-region.getBoundingClientRect().left)/w-.5)*.36;schedule();
    }
    const center=()=>{yaw=0;schedule()};
    const loss=()=>setFallback(true);
    region.addEventListener("pointermove",follow);
    region.addEventListener("pointerleave",center);
    el.addEventListener("webglcontextlost",loss);
    resize.observe(region);
    viewport.observe(region);
    move.current=v=>{target=v/100;schedule()};
    return ()=>{
      cancelAnimationFrame(frame);
      resize.disconnect();viewport.disconnect();
      region.removeEventListener("pointermove",follow);
      region.removeEventListener("pointerleave",center);
      el.removeEventListener("webglcontextlost",loss);
      model?.dispose();
      renderer?.dispose();
      move.current=()=>{};
    };
  },[]);
  const update=(n:number)=>{setValue(n);move.current(n)};
  return <div className="camera-demo">
    <div role="img" aria-label="A camera with separable body, sensor, barrel and lens" className="camera-window" ref={box}
      onPointerDown={e=>{
        if(e.isPrimary&&e.button===0){
          gesture.current={x:e.clientX,v:value,id:e.pointerId};
          e.currentTarget.setPointerCapture(e.pointerId);
        }
      }}
      onPointerMove={e=>{
        const g=gesture.current;
        if(!g||g.id!==e.pointerId) return;
        update(Math.round(Math.min(100,Math.max(0,g.v+(e.clientX-g.x)/e.currentTarget.clientWidth*215))));
      }}
      onLostPointerCapture={()=>gesture.current=null}>
      <canvas ref={canvas} hidden={fallback}/>
      {fallback?<Drawing amount={value}/>:labels.map(label=><span className="part-name" key={label}>{label}</span>)}
    </div>
    <div className="camera-tools">
      <input type="range" aria-label="Camera separation" min={0} max={100} value={value} onChange={e=>update(e.target.valueAsNumber)}/>
      <button className="stage-action" onClick={()=>update(value>50?0:100)}>
        {value>50?<><Combine size={17}/>Assemble</>:<><UnfoldHorizontal size={17}/>Pull apart</>}
      </button>
    </div>
  </div>
}
