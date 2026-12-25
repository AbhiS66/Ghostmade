"use client";
import { useEffect, useRef, useState } from "react";
import { RotateCcw, WandSparkles } from "lucide-react";

interface Point {
  x:number; y:number; z:number; tx:number; ty:number; seed:number;
  vx:number; vy:number; dx:number; dy:number; size:number;
}
type Cloud = Map<string,Point[]>;

function particlePortrait(image: HTMLImageElement, size: number):Cloud {
  const sheet=document.createElement("canvas");
  sheet.width=sheet.height=size;
  const ctx=sheet.getContext("2d",{willReadFrequently:true})!;
  ctx.drawImage(image,0,0,size,size);
  const pixels=ctx.getImageData(0,0,size,size).data;
  const cloud:Cloud=new Map();
  for(let i=0;i<pixels.length;i+=4){
    if(pixels[i+3]<145) continue;
    const x=((i/4)%size+Math.random()*.5)/size-.5;
    const y=(Math.floor(i/4/size)+Math.random()*.5)/size-.5;
    const [r,g,b]=[pixels[i],pixels[i+1],pixels[i+2]];
    const base=(r+g+b)/765;
    const hue=r>g*1.35?(g>b*2&&g>130&&g/r>.68?"yellow":"tangerine"):"cream";
    const tone=Math.min(10,Math.floor((hue==="cream"?base:(r+g*.45)/300)*11));
    // A small palette lets each colour share a single canvas path.
    const colour = hue==="cream" ? "rgb("+[34+tone*22,32+tone*22,38+tone*21].join(",")+")" :
      hue==="yellow"?"#ffd841":"rgb("+[125+tone*13,35+Math.max(0,tone-6)*17,18+tone*2].join(",")+")";
    let group=cloud.get(colour);
    if(!group){group=[];cloud.set(colour,group)}
    group.push({
      x,y,
      z:Math.sqrt(Math.max(0,.22-x*x-y*y))*.64 + base*.05 + (Math.random()-.5)*.08 + (x<-.2 && y>.04?.1:0) - .19,
      tx:0,ty:0,vx:0,vy:0,dx:0,dy:0,seed:Math.random(),
      size:.33+Math.pow(base,1.7)*.59+(hue==="cream"?0:.32)
    });
  }
  return cloud;
}

function pointText(cloud:Cloud, text:string) {
  const sheet=document.createElement("canvas");
  sheet.width=900;
  sheet.height=380;
  const ctx=sheet.getContext("2d",{willReadFrequently:true})!;
  ctx.fillStyle="#fff";
  ctx.textAlign="center";
  ctx.font='900 320px "DM Sans", sans-serif';
  const scale=Math.min(1,870/ctx.measureText(text).width);
  ctx.font='900 '+(scale*320)+'px "DM Sans", sans-serif';
  const metrics=ctx.measureText(text);
  ctx.fillText(text,450,190+(metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2);
  const pix=ctx.getImageData(0,0,sheet.width,sheet.height).data;
  const choices:number[]=[];
  for(let i=3;i<pix.length;i+=4) if(pix[i]>170) choices.push((i-3)/4);
  if(choices.length===0)return false;
  cloud.forEach(group=>group.forEach(p=>{
    const index=choices[Math.floor(Math.random()*choices.length)];
    p.tx=(index%900)/900-.5;
    p.ty=(Math.floor(index/900)-190)/900;
  }));
  return true;
}

export function Particles({active:inRange}:{active:boolean}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const [text,setText]=useState("");
  const [morphed,setMorphed]=useState(false);
  const [failed,setFailed]=useState(false);
  const morph=useRef<(word:string)=>void>(()=>{});
  const [ready,setReady]=useState(false);
  const [presented,setPresented]=useState(false);

  useEffect(()=>{
    if(!inRange)return;
    const surface=canvas.current!;
    const ctx=surface.getContext("2d");
    if(!ctx){setFailed(true);return}
    let width=0,height=0,step=110;
    let cloud:Cloud|null=null;
    let frame=0,visible=false,active=true;
    let intro=0,angle=0,amount=0,target=0,sequence=0;
    let last=0,firstFrame=true;
    const reduce=matchMedia("(prefers-reduced-motion: reduce)");
    const touch=matchMedia("(pointer: coarse)").matches;
    const pointer={x:0,y:0,active:false,pressure:0};
    const portrait=new Image();
    portrait.onload=()=>{
      if(!active) return;
      step=width<510 || touch?94:135;
      cloud=particlePortrait(portrait,step);
      setReady(true);
      play();
    };
    portrait.onerror=()=>{if(active)setFailed(true)};
    portrait.src=document.querySelector<HTMLImageElement>(".hero-ghost")?.currentSrc || "/images/ghost-sm.webp";

    function draw(now:number) {
      frame=0;
      if(!visible||!cloud||!ctx||!width||!height) return;
      const motion=!reduce.matches;
      const diff=Math.min(2,Math.max(.36,(now-last)/16.667));last=now;
      sequence+=diff*.017;
      intro=motion?Math.min(1,intro+diff*.018):1;
      const scatter=(1-intro)**3;
      amount=motion?Math.min(1,Math.max(0,amount+diff*.022*(target?1:-1))):target;
      const mix=amount*amount*(3-2*amount);
      const shift=Math.sin(mix*Math.PI);
      const size=Math.min(width*.77,height*.91);
      const spacing=size/step;
      const focus=pointer.active?(pointer.x/width-.5)*.55:Math.sin(sequence*.73)*.145;
      angle=motion?angle+(focus-angle)*.067*diff:0;
      const c=Math.cos(angle),s=Math.sin(angle);
      const cy=height*.49+(motion?Math.sin(sequence*1.27)*height*.012:0);
      const power=pointer.pressure>0?1.9:1;
      const radius=power*size*.18;
      const sq=radius*radius;
      ctx.clearRect(0,0,width,height);
      for(const [color,points] of cloud){
        ctx.fillStyle=color;
        ctx.beginPath();
        for(const p of points){
          const z=p.z*c-p.x*s;
          const depth=1+z*.3;
          let x=(p.x*c+p.z*s)*depth*size;
          let y=p.y*depth*size;
          const turn=p.seed*98.3;
          const dist=(shift*.36+scatter*1.35)*size;
          if(dist>.01){
            x+=Math.sin(turn+mix*3)*dist;
            y+=Math.cos(turn*1.2+mix*3)*dist;
          }
          x=width*.5+(1-mix)*x+p.tx*width*.9*mix;
          y=cy+(1-mix)*y+p.ty*width*.9*mix;
          const dx=x-pointer.x,dy=y-pointer.y;
          const d2=dx*dx+dy*dy;
          if(motion && pointer.active&&d2<sq) {
            const force=(1-d2/sq)**2*.19*power;
            p.vx+=(dx+dy*.58)*force*diff;
            p.vy+=(dy-dx*.58)*force*diff;
          }
          if(Math.abs(p.vx)+Math.abs(p.vy)+Math.abs(p.dx)+Math.abs(p.dy)>.01){
            p.vx=(p.vx-p.dx*.085*diff)*(.99-.14*diff);
            p.vy=(p.vy-p.dy*.085*diff)*(.99-.14*diff);
            p.dx+=p.vx*diff;
            p.dy+=p.vy*diff;
            x+=p.dx;
            y+=p.dy;
          }
          const dot=spacing*p.size*(depth+shift*.24);
          ctx.rect(x-dot*.5,y-dot*.5,dot,dot);
        }
        ctx.fill();
      }
      if(firstFrame){setPresented(true);firstFrame=false}
      if(motion)play();
    }
    function play(){if(!frame&&visible&&cloud)frame=requestAnimationFrame(draw)}
    function resize(){
      const box=surface.getBoundingClientRect();
      width=box.width;height=box.height;
      const scale=Math.min(devicePixelRatio||1,2);
      surface.width=Math.round(width*scale);
      surface.height=Math.round(height*scale);
      ctx?.setTransform(scale,0,0,scale,0,0);
      play();
    }
    const resizeObserver=new ResizeObserver(resize);
    resizeObserver.observe(surface);
    resize();
    const reveal=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(visible)play();
      else if(frame){cancelAnimationFrame(frame);frame=0}
    });
    reveal.observe(surface);
    const direct=(e:PointerEvent)=>{
      const rect=surface.getBoundingClientRect();
      pointer.active=true;pointer.x=e.clientX-rect.left;pointer.y=e.clientY-rect.top;
      pointer.pressure=e.buttons>0?1:0;
      play();
    };
    const release=()=>{pointer.active=false;pointer.pressure=0};
    surface.addEventListener("pointermove",direct);
    surface.addEventListener("pointerdown",direct);
    surface.addEventListener("pointerup",release);
    surface.addEventListener("pointercancel",release);
    surface.addEventListener("pointerleave",release);
    reduce.addEventListener("change",play);
    morph.current=(word:string)=>{
      if (!cloud) return;
      if(!target&&!pointText(cloud,word))return;
      target=1-target;
      setMorphed(!!target);
      play();
    };
    return ()=>{
      active=false;cancelAnimationFrame(frame);resizeObserver.disconnect();reveal.disconnect();
      reduce.removeEventListener("change",play);
      surface.removeEventListener("pointermove",direct);
      surface.removeEventListener("pointerdown",direct);
      surface.removeEventListener("pointerleave",release);
      surface.removeEventListener("pointerup",release);
      surface.removeEventListener("pointercancel",release);
    };
  },[inRange]);
  if(failed)return <div className="loading-scene">The portrait couldn’t load. Try another effect.</div>
  return <div className="particles">
    <div className="cloud-frame">
    <canvas ref={canvas} role="img" aria-label={morphed?"Dots forming "+(text.trim()||"BOO!"):"A moving point cloud of the Ghostmade mascot"}/>
    {!presented&&<img className="cloud-poster" alt="" width="1080" height="1080" draggable="false"
      src="/images/ghost.webp" srcSet="/images/ghost-sm.webp 720w, /images/ghost.webp 1080w" sizes="(max-width: 740px) 63vw, (max-width: 1500px) 31vw, 460px"/>}
    </div>
    <form className="particle-tools" onSubmit={e=>{e.preventDefault();morph.current(text.trim()||"BOO!")}}>
      {!morphed&&<input aria-label="Word for the particle portrait" placeholder="Type a word" value={text} onChange={e=>setText(e.target.value)} maxLength={10}/>}
      <button disabled={!ready} className="stage-action" type="submit">
        {morphed?<><RotateCcw size={17}/>Bring back the ghost</>:<><WandSparkles size={16}/>Morph</>}
      </button>
    </form>
  </div>
}
