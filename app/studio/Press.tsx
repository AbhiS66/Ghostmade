"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Download, Printer, RotateCcw, X, Check } from "lucide-react";
import { Ghost, Spark } from "./marks";

const colours=["Sunset","Dusk","Lagoon"];
const width=1440;
const height=2560;
type Phase="idle"|"rendering"|"encoding"|"done"|"error";
type Strip={start:number,end:number,pixels:Uint8ClampedArray<ArrayBuffer>};

export function Press() {
  const [phase,setPhase]=useState<Phase>("idle");
  const [hue,setHue]=useState(0);
  const [amount,setAmount]=useState(0);
  const [file,setFile]=useState("");
  const [notice,showNotice]=useState(false);
  const canvas=useRef<HTMLCanvasElement>(null);
  const controls=useRef<HTMLDivElement>(null);
  const worker=useRef<Worker|null>(null);
  const job=useRef(0);
  const preview=useRef<HTMLImageElement>(null);
  const busy=phase==="rendering"||phase==="encoding";
  const progress=Math.floor(amount/height*100);

  useEffect(()=>()=>{worker.current?.terminate();job.current++},[]);
  useEffect(()=>()=>{if(file)URL.revokeObjectURL(file)},[file]);
  useEffect(()=>{
    const visible=new IntersectionObserver(([e])=>{if(e.isIntersecting)showNotice(false)});
    visible.observe(controls.current!);
    return ()=>visible.disconnect();
  },[]);

  function stop(){
    job.current++;
    worker.current?.terminate();
    worker.current=null;
    setPhase("idle");
    setAmount(0);
    setFile("");
    showNotice(false);
  }
  function print(){
    if(busy||!canvas.current)return;
    stop();
    const token=job.current;
    const page=canvas.current;
    page.width=width;
    page.height=height;
    const ctx=page.getContext("2d",{alpha:false});
    const fail=()=>{
      if(job.current!==token)return;
      stop();setPhase("error");
    };
    if(!ctx){fail();return}
    try{
      setPhase("rendering");
      const thread=new Worker("/press/render.mjs",{type:"module"});
      worker.current=thread;
      thread.onerror=fail;
      thread.onmessageerror=fail;
      thread.onmessage=(e:MessageEvent<Strip>)=>{
        if(job.current!==token)return;
        const {start,end,pixels}=e.data;
        try{
          ctx.putImageData(new ImageData(pixels,width,end-start),0,start);
          setAmount(height-start);
          if(start!==0)return;
          thread.terminate();
          worker.current=null;
          setPhase("encoding");
          page.toBlob(blob=>{
            if(token!==job.current)return;
            if(!blob){fail();return}
            setFile(URL.createObjectURL(blob));
            setPhase("done");
            const box=controls.current?.getBoundingClientRect();
            if(box&&(box.bottom<=0||box.top>innerHeight))showNotice(true);
          },"image/png");
        }catch{fail()}
      };
      thread.postMessage({width,height,palette:hue,seed:Math.floor(Math.random()*4294967295)});
    }catch{fail()}
  }
  const downloadName="ghostmade-"+colours[hue].toLowerCase()+".png";
  const ready=phase==="done"&&file;
  const sample=phase==="idle"||phase==="error";
  return <section id="press" className="press wrap" aria-labelledby="press-title">
    <div className="press-copy">
      <h2 className="section-title" id="press-title">We even design the wait<span>.</span></h2>
      <p>Ever spent five minutes at 99%? Us too.</p>
      <p>Print a one-of-a-kind phone wallpaper. The progress bar counts real rows of pixels as they’re drawn. Keep scrolling and we’ll pop up when it’s ready.</p>
      <div className="press-controls" ref={controls}>
        <div className="palette" role="group" aria-label="Print colours">
          {colours.map((name,i)=><button key={name} aria-pressed={i===hue} disabled={busy} onClick={()=>{if(hue!==i){stop();setHue(i)}}}
            onPointerEnter={()=>{if(preview.current){const img=new Image();img.src="/press/sample-"+i+".webp"}}}>
            <span>{i===hue&&<Check size={15} aria-hidden="true"/>}</span>{name}
          </button>)}
        </div>
        <div className="press-buttons">
          {ready?<a className="button ink" download={downloadName} href={file}><Download size={20}/>Save wallpaper</a>:
            <button className="button ink run-print" onClick={print} disabled={busy}>
              {busy?<>
                <span className="progress-fill" style={{transform:"scaleX("+amount/height+")"}}/>
                <span>{phase==="encoding"?"Preparing PNG…":amount===0?"Starting press…":"Printing "+progress+"%"}</span>
              </>:<><Printer size={21} aria-hidden="true"/>{phase==="error"?"Try again":"Print my wallpaper"}</>}
            </button>}
          {busy&&<button className="text-link" onClick={stop}>Cancel</button>}
          {ready&&<button className="remix" onClick={print}><RotateCcw size={18} aria-hidden="true"/>Print another</button>}
        </div>
        <p className="print-status" role="status">
          {phase==="error"?"The press jammed. Please retry with a working connection.":
           phase==="done"?"Fresh off the press. Your PNG is ready.":
           phase==="rendering"?"Drawing your landscape in the background.":phase==="encoding"?"All 2,560 rows drawn. Saving your image.":"Free PNG · 1440 × 2560 px · Made on this device"}
        </p>
        {busy&&<progress className="sr-only" value={amount} max={height} aria-label="Pixel rows drawn"/>}
      </div>
    </div>
    <div className={"press-art press-"+phase} data-hue={hue} aria-hidden="true">
      <Spark className="paper-spark1"/><Spark className="paper-spark2"/>
      <div className="machine">
        <div className="press-top"><div><Ghost/>Ghost Press</div><i/></div>
        <div className="roller"/>
        <div className="tray">
          <div className="paper" style={{"--feed":(sample?1:amount/height)*100+"%"} as CSSProperties}>
            <div className="sheet">
              <img ref={preview} src={"/press/sample-"+hue+".webp"} loading="lazy" decoding="async" fetchPriority="low" alt="" width={432} height={768} hidden={!sample}/>
              <canvas ref={canvas} width="1" height="1" hidden={sample}/>
            </div>
            <div className="stamp">{colours[hue]}<i>Ghostmade</i></div>
          </div>
        </div>
      </div>
    </div>
    {notice&&file&&<div role="status" className="ready-note">
      <Ghost/><span>Wallpaper ready</span><a href={file} download={downloadName} onClick={()=>showNotice(false)}>Save PNG</a>
      <button aria-label="Dismiss notification" onClick={()=>showNotice(false)}><X size={19}/></button>
    </div>}
  </section>
}
