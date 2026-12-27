"use client";

import { effectPricing, includedEffects } from "@/lib/effects";
import { useEffect, useRef, useState, type ReactNode, type FormEvent } from "react";
import { X, ChevronDown, Send, LoaderCircle } from "lucide-react";
import { directions, type Direction, hourlyRate, rupees, concepts, plans, effects, type Effect, type Example, type Plan } from "./data";
import { Ghost } from "./marks";
import { briefFields, briefText } from "@/lib/brief";
import { salesEmail } from "@/lib/site";

type ModalProps = {close:()=>void,children:ReactNode,label:string,className?:string,heading?:ReactNode};
export function Modal({close,children,label,className="",heading=<Ghost className="form-ghost"/>}:ModalProps) {
  const dialog=useRef<HTMLDialogElement>(null);
  const outside=useRef(false);
  useEffect(()=>{
    const el=dialog.current!;
    const previously=document.activeElement;
    el.showModal();
    // A long dialog should always open on its title, not a field far down the page.
    const scroller = el.querySelector<HTMLElement>(".brief-scroll") ?? el;
    scroller.scrollTop=0;
    return ()=>{
      el.close();
      if(previously instanceof HTMLElement && previously.isConnected)previously.focus({preventScroll:true});
    };
  },[]);
  return <dialog className={"modal "+className} ref={dialog} aria-label={label}
    onCancel={e=>{e.preventDefault();close()}}
    onPointerDown={e=>{outside.current=e.target===e.currentTarget}}
    onClick={e=>{if(e.target===e.currentTarget && outside.current)close()}}>
    <div className="modal-content">
      <div className="modal-top">
        <button className="close" aria-label="Close dialog" onClick={close}><X size={23}/></button>
        {heading}
      </div>
      {children}
    </div>
  </dialog>
}

export type BriefDefaults = { project?: string, capHours?: number, onCapChange?: (hours: number) => void };

type BriefProps = {
  defaults?: BriefDefaults,
  stylePick:Direction|null, clearStyle:()=>void,open:boolean, close:()=>void,
  plan:Plan, choose:(p:Plan)=>void,
  example:Example|null, clearExample:()=>void, extras:Effect[], toggle:(effect:Effect)=>void, reset:()=>void,
};

const notes:Record<Plan,string>={
  website:"Preview first. Pay ₹999 only if you like it. We’ll connect your domain free. New domains cost extra.",
  dashboard:"Tell us the one thing you’d like to manage. We’ll check that it fits the ₹4,999 build.",
  custom:"We’ll estimate the hours and agree on a cap before starting. You only pay for hours worked.",
  unsure:"A rough idea is plenty. We’ll reply with the simplest way to build it and what it would cost.",
};
const placeholders:Record<Plan,string>={
  website:"A site for my bakery, with a menu, opening times and a WhatsApp link.",
  dashboard:"I’d like customers to request appointments and my team to approve them.",
  custom:"We need a portal where our clients and staff can track jobs and invoices.",
  unsure:"What does your business do? What would you like a visitor to be able to do?",
};

function RollingTotal({hours}:{hours:number}){
  const total=rupees(hourlyRate*hours);
  return <strong className="rolling-total">
    <span className="sr-only">{total}</span>
    <span aria-hidden="true" className="digits">
      {Array.from(total).map((character,i)=>{
        const key=total.length-i;
        if(!/\d/.test(character))return <span key={key}>{character}</span>;
        return <span key={key} className="reel"><span style={{transform:"translateY(-"+Number(character)*10+"%)"}}>
          {Array.from("0123456789",n=><i key={n}>{n}</i>)}
        </span></span>
      })}
    </span>
  </strong>
}

export function Brief({defaults,stylePick,clearStyle,open,close,plan,choose,example,clearExample,extras,toggle,reset}:BriefProps) {
  const [editedHours,setHours]=useState<number | null>(null);
  const [editedCap,setCap]=useState<boolean | null>(null);
  const hours=editedHours ?? defaults?.capHours ?? 5;
  const includeCap=editedCap ?? (defaults?.capHours !== undefined);
  const [email,setEmail]=useState("");
  const [editedProject,setProject]=useState<string | null>(null);
  const project=editedProject ?? defaults?.project ?? "";
  const [pending,setPending]=useState(false);
  const [error,setError]=useState("");
  const [receipt,setReceipt]=useState("");
  const attempt=useRef({id:"",details:""});
  const inFlight=useRef<AbortController|null>(null);
  const eventRef=useRef<HTMLDivElement>(null);
  const reference=concepts.find(c=>c.id===example);
  const free=plan==="website";
  const draft = {
    stylePick: stylePick ?? undefined, capHours: plan === "custom" && includeCap ? hours : undefined,
    email: email.trim(), project: project.trim(), plan, example, extras,
  };

  async function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if(inFlight.current) return;
    const form=e.currentTarget;
    if(project.trim().length<8) {
      setError("Tell us a little more about your project, at least 8 characters.");
      form.querySelector("textarea")?.focus();
      return;
    }
    setError("");
    setPending(true);
    const data={...draft, fax:new FormData(form).get("fax")};
    const details=JSON.stringify(data);
    const controller=new AbortController();
    inFlight.current=controller;
    const timer=window.setTimeout(()=>controller.abort(),15000);
    try{
      if(attempt.current.details!==details)attempt.current={id:crypto.randomUUID(),details};
      const res=await fetch("/api/briefs",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({...data,id:attempt.current.id}),signal:controller.signal,
      });
      const reply=await res.json() as {ok?:boolean,message?:string};
      if(inFlight.current!==controller)return;
      if(!res.ok||reply.ok!==true) {
        if(res.status===409)attempt.current.details="";
        setError(reply.message || "We couldn’t confirm delivery. Please try again.");
        return;
      }
      setReceipt(attempt.current.id.slice(0,8).toUpperCase());
      setProject(null);
      setHours(null);
      setCap(null);
      attempt.current.details="";
      reset();
      requestAnimationFrame(()=>eventRef.current?.focus());
    }catch{
      if(inFlight.current===controller)setError("We didn’t get confirmation. Check your connection and try again.");
    }finally{
      window.clearTimeout(timer);
      if(inFlight.current===controller){
        inFlight.current=null;
        setPending(false);
      }
    }
  }
  function dismiss(){
    if(receipt) {setReceipt("");setEmail("")}
    if(inFlight.current){
      // Keep the attempt ID. A late response can no longer overwrite a new draft.
      inFlight.current.abort();
      inFlight.current=null;
      setPending(false);
      setError("We didn’t get confirmation. Send the same brief again to check it. It won’t be saved twice.");
    }else setError("");
    close();
  }
  if(!open)return null;
  return <Modal close={dismiss} heading={receipt?null:undefined} label={receipt?"Brief received":free?"Get a free preview":"Start a project"} className="brief-modal">
    <div className="brief-scroll">
    {receipt?
      <div className="done" role="status" tabIndex={-1} ref={eventRef}>
        <svg viewBox="0 0 70 70" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="35" cy="35" r="31" pathLength="1"/><path d="m21 35 10 10 19-20" pathLength="1"/>
        </svg>
        <h2>Brief received.</h2>
        <p>We’ll read it and get back to you at <strong>{email}</strong>. Nothing to pay now.</p>
        <p className="receipt-id">Your reference is <b>GM-{receipt}</b></p>
        <button className="button ink" onClick={dismiss}>Back to the site</button>
      </div>:
      <form onSubmit={submit}>
        <h2>{free?"Get a free preview.":"Start a project."}</h2>
        <fieldset disabled={pending}>
          <label>What do you need?
            <span className="select-field">
              <select value={plan} onChange={e=>choose(e.target.value as Plan)}>
                {plans.map(p=><option value={p.id} key={p.id}>{p.id==="custom"?"Custom":p.label}{p.price&&" · "+p.price}{p.id==="custom"&&" / hour"}</option>)}
              </select><ChevronDown aria-hidden="true" size={19}/>
            </span>
          </label>
          <p className="option-info">{notes[plan]}</p>
          {plan==="custom"&&<div className="budget">
            <div>Example cap · {hours} {hours===1?"hour":"hours"}<RollingTotal hours={hours}/></div>
            <input type="range" name="hours" aria-label="Example hour limit" min="1" max="80" value={hours}
              aria-valuetext={hours+(hours===1?" hour at ":" hours at ")+rupees(hourlyRate)+" an hour, "+rupees(hours*hourlyRate)+" total"}
              onChange={e=>(defaults?.onCapChange ?? setHours)(e.target.valueAsNumber)}/>
            <label><input type="checkbox" checked={includeCap} onChange={e=>setCap(e.target.checked)}/>Suggest this cap in my brief</label>
          </div>}
          {stylePick&&<div className="attached"><strong>Design style</strong>
            <button type="button" onClick={clearStyle} aria-label="Remove design style">{directions.find(d=>d.id===stylePick)?.name} <X size={16}/></button>
          </div>}
          {reference&&<div className="attached"><strong>Style reference</strong>
            <button type="button" onClick={clearExample} aria-label={"Remove "+reference.name+" reference"}>{reference.name} <X size={16}/></button>
          </div>}
          {extras.length>0&&<div className="extra-block"><strong aria-live="polite">{Math.min(extras.length, includedEffects)} of {includedEffects} included effects selected{extras.length > includedEffects && ` · ${extras.length - includedEffects} to quote`}</strong><p className="option-info">{effectPricing}</p>
            <div className="attached">{extras.map(id=>{
              const title=effects.find(e=>e.id===id)?.title;
              return <button key={id} type="button" aria-label={"Remove "+title} onClick={()=>toggle(id)}>{title} <X size={15}/></button>
            })}</div>
          </div>}
          <label>Tell us about your project
            <textarea value={project} name="project" placeholder={placeholders[plan]} rows={4} minLength={8} maxLength={2000} required onChange={e=>{setProject(e.target.value);setError("")}}/>
          </label>
          <label>Where can we reply?
            <input value={email} type="email" name="email" autoComplete="email" placeholder="you@example.com" required maxLength={254} onChange={e=>{setEmail(e.target.value);setError("")}}/>
          </label>
          <label aria-hidden="true" className="trap">Leave this blank<input name="fax" autoComplete="off" tabIndex={-1}/></label>
          {error&&<p className="form-error" role="alert">{error}{" "}
            <a href={`mailto:${salesEmail}?subject=Ghostmade%20project%20brief&body=${encodeURIComponent(briefText(briefFields(draft)))}`}>
              Open your email app to send the brief to {salesEmail}
            </a>
          </p>}
          <button type="submit" className="button orange">
            {pending?<><LoaderCircle className="spinner" size={21} aria-hidden="true"/>Sending brief…</>:<>{free?"Request my preview":"Send my brief"}<Send size={18} aria-hidden="true"/></>}
          </button>
          <p className="privacy-line">We’ll use these details to discuss your project.<br/>
            Prefer email? <a href={"mailto:" + salesEmail}>{salesEmail}</a>
          </p>
        </fieldset>
      </form>}
    </div>
  </Modal>
}

export function Privacy({close}:{close:()=>void}) {
  return <Modal label="Privacy" close={close} className="privacy-modal">
    <h2>Privacy</h2>
    <p>When you send a brief, we store your email, project details, selected plan, any design references and the time of your request. We use them to discuss your project. We log the submitting page, plan and brief reference to see which pages lead to enquiries. Please leave passwords and sensitive information out of your message.</p>
    <p>Briefs go to the studio’s sales inbox. We use Resend for email delivery and may keep a copy in our project database. To update or delete a brief, email <a href={"mailto:"+salesEmail}>{salesEmail}</a> with your reference.</p>
    <p>Your theme and pet preferences stay in this browser. Saved effects stay for this tab’s session. The concept demos and print maker work on your device and don’t place orders or make real bookings.</p>
    <button className="button ink" onClick={close}>Got it</button>
  </Modal>
}
