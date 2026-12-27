"use client";

import { useState, useSyncExternalStore } from "react";
import { ArrowUpRight, Camera, Check, CornerUpLeft, Paintbrush, RotateCcw } from "lucide-react";
import "./booking-desk.css";

function watchHash(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

const slots = ["Friday at 10 am", "Saturday at 2 pm"];
const studios = ["Daylight", "Soundstage"];
const venues = ["Our office", "Your studio"];
const hours = [2, 4];
const lengths = hours.map(value => `${value} hours`);
const teams = ["12 people", "30 people"];

function Choice({ name, options, selected, choose }: {
  name: string; options: string[]; selected: number; choose: (value: number) => void;
}) {
  return <fieldset>
    <legend>{name}</legend>
    <div>{options.map((option, i) => <button type="button" key={option}
      aria-pressed={selected === i} onClick={() => choose(i)}>{option}</button>)}</div>
  </fieldset>;
}

function DeskStamp({ workshop }: { workshop: boolean }) {
  return <svg className="desk-stamp" viewBox="0 0 108 90" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round">
    <path d="M17 12v17m-8-8h16m59 47v14m-7-7h14M71 6v8m-4-4h8" />
    {workshop ? <>
      <path d="M31 69C6 51 39 7 67 24c24 14 17 45-5 38-7-2-14-1-11 7s-11 7-20 0Z" fill="var(--tint)" />
      <circle cx="41" cy="59" r="4.8" fill="#fffae9" />
      <g fill="currentColor" stroke="none"><circle cx="33" cy="45" r="5.1"/><circle cx="46" cy="33" r="5.1"/><circle cx="63" cy="36" r="5.1"/></g>
      <path d="M53 53Q60 46 61 44l31-30q4-4 6 0L68 53l-8 6Z" fill="#fffae9"/>
      <path d="M61 46l7 6M54 53c-11 1-4 10-14 13q17 4 20-7Z" fill="currentColor"/>
    </> : <>
      <path d="M17 36h17l7-12h23l7 12h14q7 0 7 7v25q0 6-7 6H17q-6 0-6-6V42q0-6 6-6Z" fill="var(--tint)" />
      <path d="M11 47h81M18 35v-6h11v6M50 30h7M18 53v14m6-14v14"/>
      <circle cx="55" cy="55" r="21" fill="#fffae9" />
      <circle cx="55" cy="55" r="14" fill="currentColor" />
      <path d="M47 55q1-6 7-7" stroke="#fffae9"/>
      <path d="M82 28l8-11m-2 15 12-4m-23-4 2-10"/>
    </>}
  </svg>;
}

function Request({ workshop }: { workshop: boolean }) {
  const [room, setRoom] = useState(0);
  const [time, setTime] = useState(0);
  const [size, setSize] = useState(0);
  const [reply, setReply] = useState<"accepted" | "alternative" | null>(null);
  const place = workshop ? (room === 0 ? "at your office" : "at our studio") : (room === 0 ? "in the daylight room" : "on the soundstage");
  const amount = (workshop ? teams : lengths)[size];
  const confirmation = workshop ? `workshop for ${amount}` : `${hours[size]}-hour shoot`;
  const update = (setter: (index: number) => void, current: number) => (value: number) => {
    if (current !== value) { setter(value); setReply(null); }
  };
  return <div className="booking-board" data-nosnippet="">
    <div className="booking-pick">
      <h3><span>01</span> Customer request</h3>
      <Choice name={workshop ? "Venue" : "Room"} options={workshop ? venues : studios}
        selected={room} choose={update(setRoom, room)}/>
      <Choice name="Preferred time" options={slots} selected={time} choose={update(setTime, time)}/>
      <Choice name={workshop ? "Group size" : "Duration"} options={workshop ? teams : lengths}
        selected={size} choose={update(setSize, size)}/>
    </div>
    <div className="booking-inbox">
      <h3><span>02</span> Your inbox</h3>
      <div className="booking-slip">
        <DeskStamp workshop={workshop}/>
        <div role="status" aria-atomic="true">
          <div className="booking-status" key={reply ?? "new"} data-reply={reply}>
            {reply === "accepted" ? "Accepted" : reply === "alternative" ? "Time proposed" : "Pending review"}
          </div>
          <strong>{workshop ? "Team workshop" : "Studio hire"}</strong>
          <p>{slots[time]} · {amount}<br/>{workshop ? (room === 0 ? "At the client’s office" : "At your studio") : (room === 0 ? "Daylight room" : "Soundstage")}</p>
          <div className="booking-reply">
            {reply === "accepted" ? <p><b>Draft reply</b> We’ve confirmed your {confirmation} {place} for {slots[time]}.</p>
              : reply === "alternative" ? <p><b>Draft reply</b> Could we move your {confirmation} {place} to {slots[1-time]}?</p>
              : <p><b>Review the request</b> Check your calendar. Accept this time or suggest another.</p>}
          </div>
        </div>
        <div className="booking-buttons" role="group" aria-label="Try a response">
          <button type="button" aria-pressed={reply === "accepted"} onClick={() => setReply("accepted")}><Check aria-hidden="true" size={18}/>Accept</button>
          <button type="button" aria-pressed={reply === "alternative"} onClick={() => setReply("alternative")}><CornerUpLeft aria-hidden="true" size={17}/>Offer {time === 0 ? "Sat" : "Fri"}</button>
        </div>
      </div>
    </div>
  </div>;
}

export function BookingDesk({ plan }: { plan: (brief: string) => void }) {
  const workshop = useSyncExternalStore(watchHash, () => location.hash === "#workshop", () => false);
  const [version, reset] = useState(0);
  const brief = workshop
    ? "I run workshops. I need a private inbox to review requests by venue, preferred time and group size, then accept or suggest a different time."
    : "I rent out a studio. I need a private inbox to review shoot requests by room, preferred time and duration, then accept or suggest a different time.";
  return <section className="booking-desk" aria-labelledby="desk-title" data-workshop={workshop}>
    <span id="studio" aria-hidden="true" /><span id="workshop" aria-hidden="true" />
    <div className="desk-intro">
      <h2 id="desk-title">Try a booking<br/> <em>request.</em></h2>
      <div>
        <p>Try a photo studio booking or a group workshop. Pick the details as a customer, then reply as the owner. No bookings or messages leave this browser.</p>
        <div className="desk-switch" role="group" aria-label="Try a business">
          <a href="#studio" aria-current={workshop ? undefined : "location"}><Camera aria-hidden="true" size={20}/>Studio hire</a>
          <a href="#workshop" aria-current={workshop ? "location" : undefined}><Paintbrush aria-hidden="true" size={20}/>Workshop</a>
        </div>
      </div>
    </div>
    <Request workshop={workshop} key={String(workshop) + version}/>
    <div className="desk-finish">
      <button type="button" onClick={() => reset(n => n+1)}><RotateCcw size={16} aria-hidden="true"/>Reset demo</button>
      <button type="button" className="button ink" onClick={() => plan(brief)}>Plan my {workshop ? "workshop" : "studio"} inbox <ArrowUpRight size={20} aria-hidden="true"/></button>
    </div>
    <p className="desk-scope">One request queue with a staff login fits the ₹4,999 package. You send replies yourself. Calendar sync, payments and automatic messaging need a separate quote.</p>
  </section>;
}
