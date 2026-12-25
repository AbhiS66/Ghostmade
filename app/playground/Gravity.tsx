"use client";

import Matter from "matter-js";
import { useEffect, useRef, useState } from "react";
import { Orbit, RotateCcw } from "lucide-react";

const colours=["#e6fa58","#ff875f","#fff4e4","#ffa5c5","#92eddc","#ffd542"];
const word=Array.from("GHOST!");
const step=1000/60;
const keep=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(v,hi));

export default function Gravity() {
  const surface=useRef<HTMLCanvasElement>(null);
  const controls=useRef({flip:()=>{},reset:()=>{}});
  const [rising,setRising]=useState(false);
  useEffect(()=>{
    const canvas=surface.current!;
    const ctx=canvas.getContext("2d")!;
    const {Engine,Composite,Bodies,Body,Query,Sleeping}=Matter;
    const engine=Engine.create({enableSleeping:true,positionIterations:8});
    const reduce=matchMedia("(prefers-reduced-motion: reduce)");
    const W=760;
    let H=400;
    let bodies:Matter.Body[]=[];
    let glyphs:{letter:string,x:number,y:number}[]=[];
    let width=0,height=0,ratio=1,fontSize=145;
    let alive=true,playing=false,frame=0,time=0,leftover=0;
    let grip:null|{body:Matter.Body,dx:number,dy:number,last:number,vx:number,vy:number,pointer:number}=null;

    function draw(){
      ctx.clearRect(0,0,W,H);
      ctx.font=fontSize+'px Anton, sans-serif';
      ctx.lineJoin="round";
      ctx.lineWidth=6;
      for(let i=0;i<bodies.length;i++){
        const {position,angle}=bodies[i];
        const {letter,x,y}=glyphs[i];
        ctx.save();
        ctx.translate(position.x,position.y);
        ctx.rotate(angle);
        ctx.strokeStyle="#201825";
        ctx.fillStyle="#201825";
        ctx.strokeText(letter,x+3,y+7);
        ctx.fillText(letter,x+3,y+7);
        ctx.strokeText(letter,x,y);
        ctx.fillStyle=colours[i];
        ctx.fillText(letter,x,y);
        ctx.restore();
      }
    }
    function tick(now:number){
      frame=0;
      if(!playing || !alive) return;
      leftover+=Math.min(50,now-time);
      time=now;
      while(leftover>=step){
        Engine.update(engine,step);
        leftover-=step;
      }
      draw();
      if(bodies.some(b=>!b.isSleeping) || grip) wake();
    }
    function wake(){
      if(!playing||!alive||frame)return;
      frame=requestAnimationFrame(tick);
    }
    function reset() {
      grip=null;
      Composite.clear(engine.world,false);
      Engine.clear(engine);
      engine.gravity.y=1.2;
      setRising(false);
      ctx.font='160px Anton, sans-serif';
      const measured=word.map(letter=>ctx.measureText(letter).width);
      fontSize=Math.min(H*.54,160*(W-155)/measured.reduce((a,b)=>a+b,0));
      ctx.font=fontSize+'px Anton, sans-serif';
      const metrics=word.map(c=>ctx.measureText(c));
      const widths=metrics.map(m=>m.actualBoundingBoxRight+m.actualBoundingBoxLeft+9);
      const cap=metrics[0].actualBoundingBoxAscent+metrics[0].actualBoundingBoxDescent;
      const gap=11;
      let x=(W-widths.reduce((a,b)=>a+b,0)-(word.length-1)*gap)/2;
      glyphs=metrics.map((m,i)=>({letter:word[i],x:(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,
        y:(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2-2}));
      bodies=widths.map((w,i)=>{
        const options={restitution:.61,friction:.46,frictionAir:.008,sleepThreshold:45};
        const body=Bodies.rectangle(x+w/2,H*.43+Math.sin(i*1.4)*6,w,cap+11,{
          ...options,chamfer:{radius:(i===2||i===0?widths[i]*.31:7)}
        });
        Body.setAngle(body,.046*Math.sin(i*5));
        Body.setAngularVelocity(body,reduce.matches?0:(Math.random()-.5)*.028);
        x+=w+gap;
        return body;
      });
      const ground={isStatic:true,friction:.24,restitution:.35};
      Composite.add(engine.world,[...bodies,
        Bodies.rectangle(-75,H/2,150,H+300,ground),
        Bodies.rectangle(W+75,H/2,150,H+300,ground),
        Bodies.rectangle(W/2,H+74,W+300,150,ground),
        Bodies.rectangle(W/2,-74,W+300,150,ground),
      ]);
      if(reduce.matches)for(const b of bodies)Sleeping.set(b,true);
      draw();wake();
    }
    function resize(){
      const rect=canvas.getBoundingClientRect();
      if(!rect.width||!rect.height || (rect.width===width && rect.height===height))return;
      width=rect.width;height=rect.height;
      ratio=W/width;H=height*ratio;
      const quality=Math.min(2,devicePixelRatio);
      canvas.width=Math.round(width*quality);
      canvas.height=Math.round(height*quality);
      ctx.setTransform(quality/ratio,0,0,quality/ratio,0,0);
      reset();
    }
    function pos(e:PointerEvent){
      const rect=canvas.getBoundingClientRect();
      return {x:(e.clientX-rect.left)*ratio,y:(e.clientY-rect.top)*ratio};
    }
    function grab(e:PointerEvent){
      if(!e.isPrimary||e.button!==0)return;
      const p=pos(e);
      const body=Query.point(bodies,p).pop();
      if(!body)return;
      canvas.setPointerCapture(e.pointerId);
      Sleeping.set(body,false);
      Body.setStatic(body,true);
      grip={body,dx:p.x-body.position.x,dy:p.y-body.position.y,last:e.timeStamp,vx:0,vy:0,pointer:e.pointerId};
      wake();
    }
    function move(e:PointerEvent){
      if(!grip||grip.pointer!==e.pointerId)return;
      const p=pos(e);
      const {body,dx,dy,last}=grip;
      const h=(body.bounds.max.y-body.bounds.min.y)/2,w=(body.bounds.max.x-body.bounds.min.x)/2;
      const target={x:keep(p.x-dx,w,W-w),y:keep(p.y-dy,h,H-h)};
      const dt=step/Math.max(8,e.timeStamp-last);
      grip.vx=(target.x-body.position.x)*dt;
      grip.vy=(target.y-body.position.y)*dt;
      grip.last=e.timeStamp;
      Body.setPosition(body,target);
      wake();
    }
    function release(e:PointerEvent){
      if(!grip||e.pointerId!==grip.pointer)return;
      const {body,vx,vy,last}=grip;
      const force=e.timeStamp-last<120?1:0;
      Body.setStatic(body,false);Sleeping.set(body,false);
      Body.setVelocity(body,{x:keep(vx*force,-23,23),y:keep(vy*force,-22,22)});
      Body.setAngularVelocity(body,keep(vx*.011,-.18,.18)*force);
      grip=null;wake();
    }
    const observe=new ResizeObserver(resize);
    const viewport=new IntersectionObserver(([entry])=>{
      playing=entry.isIntersecting;
      if(playing)wake();
    });
    viewport.observe(canvas);
    document.fonts.load("120px Anton").catch(()=>{}).then(()=>{
      if(!alive)return;
      resize();
      observe.observe(canvas);
    });
    controls.current={reset,flip(){
      engine.gravity.y*=-1;
      setRising(engine.gravity.y<0);
      bodies.forEach(body=>{
        if(body.isStatic)return;
        Sleeping.set(body,false);
        Body.setAngularVelocity(body,(Math.random()-.5)*.22);
        Body.setVelocity(body,{x:(Math.random()-.5)*15,y:engine.gravity.y*(5+Math.random()*8)});
      });
      wake();
    }};
    canvas.addEventListener("pointerdown",grab);
    canvas.addEventListener("pointermove",move);
    canvas.addEventListener("pointerup",release);
    canvas.addEventListener("pointercancel",release);
    canvas.addEventListener("lostpointercapture",release);
    return ()=>{
      alive=false;cancelAnimationFrame(frame);
      observe.disconnect();viewport.disconnect();Engine.clear(engine);
      canvas.removeEventListener("pointerdown",grab);
      canvas.removeEventListener("pointermove",move);
      canvas.removeEventListener("pointerup",release);
      canvas.removeEventListener("pointercancel",release);
      canvas.removeEventListener("lostpointercapture",release);
    };
  },[]);
  return <div className="gravity">
    <canvas ref={surface} aria-label="The letters of GHOST bounce and collide when you flip gravity." role="img"/>
    <div className="gravity-tools">
      <button className="stage-action" aria-pressed={rising} onClick={()=>controls.current.flip()}><Orbit size={19}/>Flip gravity</button>
      <button className="stage-action reset-gravity" aria-label="Reset letters" onClick={()=>controls.current.reset()}><RotateCcw size={19}/></button>
    </div>
  </div>
}
