"use client";

import { useState } from "react";
import { AudioLines, Check, ChevronLeft, ChevronRight, Heart, Minus, Plus, Mountain } from "lucide-react";
import { Modal } from "./Modal";
import { Picture } from "./Work";
import { concepts, type Example, type StartBrief, rupees } from "./data";
import { Spark } from "./marks";

const bakes = [
  [["Butter croissant",145],["Almond twist",180],["Pain au chocolat",190]],
  [["Country sourdough",250],["Milk loaf",160],["Rosemary focaccia",230]],
] as const;
const outings = [
  ["Tuesday", "5 km", "6:30 am", "A chatty loop around the park. All paces welcome."],
  ["Thursday", "8 km", "6:00 am", "Intervals on the track. Warm up, speed up, cool down."],
  ["Sunday", "15 km", "5:45 am", "An easy long run along the coast. Bring water and a breakfast plan."],
];
const finishes = ["Lavender", "Peach", "Sky"];
const packs = [[4,320],[6,450],[12,840]];

export function Swatches({choice,select}:{choice:number,select:(i:number)=>void}){
  return <div className="swatches" role="group" aria-label="Headphone finish">
    {finishes.map((name,i)=><button key={name} aria-pressed={i===choice} aria-label={name} onClick={()=>select(i)}><span/></button>)}
  </div>
}

function Stepper({label,value,update,min=0,max=20}:{label:string,value:number,update:(n:number)=>void,min?:number,max?:number}) {
  return <div className="stepper">
    <button disabled={value===min} onClick={()=>update(value-1)} aria-label={"Decrease "+label}><Minus size={15}/></button>
    <span>{value}</span>
    <button disabled={value===max} onClick={()=>update(value+1)} aria-label={"Increase "+label}><Plus size={15}/></button>
  </div>
}

function Bakery(){
  const [type,setType]=useState(0);
  const [bag,setBag]=useState<Record<string,number>>({});
  const menu=bakes.flat();
  const total=menu.reduce((tot,[name,price])=>tot+price*(bag[name]||0),0);
  return <>
    <h3>Today’s menu</h3>
    <div className="subtabs">{["Pastries","Bread"].map((label,i)=>
      <button key={label} onClick={()=>setType(i)} aria-pressed={type===i}>{label}</button>
    )}</div>
    <div className="bakes">{bakes[type].map(([name,price])=><div key={name}>
      <span>{name}<small>{rupees(price)}</small></span>
      <Stepper label={name} value={bag[name]||0} update={n=>setBag({...bag,[name]:n})}/>
    </div>)}</div>
    <div className="subtotal" aria-live="polite"><span>Bag total</span><strong>{rupees(total)}</strong></div>
  </>
}

function RunClub(){
  const [index,setIndex]=useState(0);
  const [saved,setSaved]=useState<number|null>(null);
  const [day,km,time,info]=outings[index];
  return <>
    <h3>Pick a run</h3>
    <div className="subtabs">{outings.map(([day,distance],i)=>
      <button key={day} onClick={()=>setIndex(i)} aria-pressed={index===i}>{distance}</button>
    )}</div>
    <div className="run-details" key={day}><strong>{day} · {time}</strong><p>{info}</p></div>
    <button className="button demo-button" aria-pressed={saved===index} onClick={()=>setSaved(saved===index?null:index)}>
      {saved===index?<><Check size={20}/>Run saved</>:"Save "+km+" run"}
    </button>
  </>
}
function Audio({finish,setFinish}:{finish:number,setFinish:(n:number)=>void}) {
  const [favourite,setFavourite]=useState(false);
  return <>
    <h3>Mono Air</h3>
    <p>Featherlight headphones. For deep work and exceptionally loud neighbours.</p>
    <div className="finish-info">Finish · <b aria-live="polite">{finishes[finish]}</b></div>
    <Swatches choice={finish} select={setFinish}/>
    <button className="button demo-button" aria-pressed={favourite} onClick={()=>setFavourite(!favourite)}>
      <Heart key={String(favourite)} size={21} fill={favourite?"currentColor":"none"}/>{favourite?"Saved to wishlist":"Save to wishlist"}
    </button>
  </>
}

function isoDay(d: Date) {
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
}
function Stay() {
  const [today]=useState(()=>isoDay(new Date()));
  const [date,setDate]=useState(today);
  const [nights,setNights]=useState(2);
  const [request,setRequest]=useState<"draft"|"pending"|"approved"|"declined">("draft");
  const [host,asHost]=useState(false);
  const arrival=new Date(date+"T12:00:00");
  const end=new Date(date+"T12:00:00");
  end.setDate(end.getDate()+nights);
  const valid=date>=today&&!Number.isNaN(end.getTime());
  const display=(d:Date)=>d.toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
  const total=rupees(3600*nights);
  if(request==="draft")return <>
    <h3>Plan a stay</h3>
    <p>A cabin for two. {rupees(3600)} per night.</p>
    <label className="stay-date">Check-in<input type="date" value={date} min={today} onChange={e=>setDate(e.target.value)}/></label>
    <div className="night-count">Nights <Stepper label="nights" min={1} max={14} value={nights} update={setNights}/></div>
    <p aria-live="polite">{valid ? "Check out "+display(end) : "Choose today or a future date."}</p>
    <div className="subtotal"><span>Estimated stay</span><strong>{valid?total:"—"}</strong></div>
    <button className="button demo-button request-demo" disabled={!valid} onClick={()=>{setRequest("pending");asHost(true)}}>Try a booking request</button>
  </>;
  return <div className="stay-views">
    <div className="subtabs" role="group" aria-label="Booking perspective">
      <button onClick={()=>asHost(false)} aria-pressed={!host}>Guest view</button>
      <button onClick={()=>asHost(true)} aria-pressed={host}>Host view</button>
    </div>
    <div key={host?"host":"guest"} className="stay-inbox">
      <h3>{host?"Host inbox":"Your stay"}</h3>
      <p>{host?"This is where you manage requests.":"See the same booking as a guest."}</p>
      <div className="stay-ticket">
        <strong>{display(arrival)} – {display(end)}</strong>
        <span>2 guests · {nights} {nights===1?"night":"nights"} · {total}</span>
        <span aria-live="polite" className={"stay-status "+request}>{request==="pending"?"Awaiting approval":request==="approved"?"Approved":"Declined"}</span>
      </div>
      {request==="pending"&&host?<div className="stay-actions">
        <button className="button demo-button" onClick={()=>setRequest("approved")}>Approve</button>
        <button className="button" onClick={()=>setRequest("declined")}>Decline</button>
      </div>:<button className="stay-other button demo-button" onClick={()=>asHost(!host)}>{host?"See guest’s view":"Open host inbox"}</button>}
      <button className="stay-again" onClick={()=>setRequest("draft")}>Try another request</button>
    </div>
  </div>
}
function Soda({pack,select}:{pack:number,select:(n:number)=>void}) {
  const [amount,setAmount]=useState(1);
  const [size,price]=packs[pack];
  return <>
    <h3>Build a pack</h3>
    <p>Real mango. Tiny bubbles. Zero chance of sharing.</p>
    <div className="subtabs">{packs.map(([n],i)=><button key={n} aria-pressed={i===pack} onClick={()=>select(i)}>{n} cans</button>)}</div>
    <div className="night-count">Packs <Stepper label="packs" value={amount} min={1} update={setAmount}/></div>
    <div className="subtotal" aria-live="polite"><span>{size*amount} cans</span><strong>{rupees(price*amount)}</strong></div>
  </>
}

function StudioSample({example}:{example:Example}){
  const [option,setOption]=useState(0);
  const site=concepts.find(c=>c.id===example)!;
  return <div className={"showcase demo-"+example} data-option={option}>
    <div className="demo-art">
      <h2>{example==="phones"?<><AudioLines/>mono</>:example==="ridge"?<><Mountain/>Offgrid</>:site.name}</h2>
      {example==="gulp"&&<div className="cans" key={option}>{Array.from({length:option+1},(_,i)=><Picture key={i} site={site} full/>)}</div>}
      {example!=="gulp"&&<Picture site={site} full/>}
      {example==="stride"&& <span>MOVE<br/>FASTER<span>.</span></span>}
      {example==="ridge"&&<span>Get lost<br/>in nature.</span>}
      {["croissant","gulp"].includes(example)&&<><Spark className="spark-left"/><Spark className="spark-right"/></>}
    </div>
    <div className="demo-panel">
      {example==="croissant"?<Bakery/>:example==="stride"?<RunClub/>:example==="ridge"?<Stay/>:
        example==="phones"?<Audio finish={option} setFinish={setOption}/>:<Soda pack={option} select={setOption}/>}
    </div>
  </div>
}

export function Concepts({example,browse,start,close}:{example:Example,browse:(id:Example)=>void,start:StartBrief,close:()=>void}){
  const index=concepts.findIndex(c=>c.id===example);
  const site=concepts[index];
  return <Modal close={close} label="Interactive website concept" className="concept-modal"
    heading={<div className="demo-title"><span aria-live="polite">{site.kind}</span> <span>· Interactive concept</span></div>}>
    <StudioSample example={example} key={example}/>
    <div className="demo-bottom">
      <div className="pager">
        <button aria-label="Previous sample" onClick={()=>browse(concepts[(index+4)%5].id)}><ChevronLeft/></button>
        <button aria-label="Next sample" onClick={()=>browse(concepts[(index+1)%5].id)}><ChevronRight/></button>
      </div>
      <p>Demo only. No real orders or bookings.</p>
      <button className="button ink" onClick={()=>start(example==="ridge"?"dashboard":example==="croissant"?"website":"unsure",example)}>{example==="ridge"?"Use this flow":"Use this style"}</button>
    </div>
  </Modal>
}
