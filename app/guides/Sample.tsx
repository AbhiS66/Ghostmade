"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import { ArrowLeft, ArrowRight, Clock3, Flower2, MapPin, Sun } from "lucide-react";
import { Spark } from "../studio/marks";
import { rupees } from "../studio/data";
import type { GuideId } from "./directory";
import "./samples.css";

function Illustration({ name, width, height }: { name: string; width: number; height: number }) {
  return <picture>
    <source type="image/avif" media="(max-width: 560px)" srcSet={"/guides/" + name + "-sm.avif"} />
    <img src={"/guides/" + name + ".webp"} width={width} height={height} alt="" fetchPriority="high" />
  </picture>;
}

function Choices({ label, options, active, choose }: {
  label: string; options: string[]; active: number; choose: (index: number) => void;
}) {
  return <div className="sample-choices" role="group" aria-label={label}>
    {options.map((text, i) => <button key={text} type="button" aria-pressed={i === active}
      onClick={() => choose(i)}>{text}</button>)}
  </div>;
}

const visits = [
  ["Powai clinic", "Lake Road · Mon–Sat, 9 am to 6 pm"],
  ["We come to you", "Home visits in Powai and Chandivali"],
];

function Physio() {
  const [active, setActive] = useState(0);
  return <div className="sample-motion" data-home={active === 1}>
    <div className="motion-track" aria-hidden="true">
      <div className="motion-brand"><i/>Reform</div>
      <span>Physiotherapy</span>
      <b>{active ? "HOME" : "MOVE"}</b>
      <div className="motion-print" key={active}>
        <i/><i/><i/>
        <Image src="/guides/motion.webp" width={960} height={960} alt="" fetchPriority="high" loading="eager" unoptimized />
      </div>
    </div>
    <div className="motion-book">
      <Choices label="Where to see a physiotherapist" options={["At the clinic", "At home"]} active={active} choose={setActive}/>
      <div className="sample-answer" aria-live="polite" aria-atomic="true">
        <strong>{visits[active][0]}</strong>
        <span>{visits[active][1]}</span>
      </div>
    </div>
  </div>;
}

const sessions = [
  ["Mon", "Lake Road", "9 am – 1 pm"],
  ["Tue", "Park Avenue", "4 pm – 7 pm"],
  ["Wed", "Lake Road", "10 am – 1 pm"],
  ["Thu", "Park Avenue", "2 pm – 5 pm"],
  ["Fri", "Lake Road", "4 pm – 7 pm"],
  ["Sat", "Park Avenue", "9 am – 12 pm"],
];

function Doctors() {
  const [active, setActive] = useState(0);
  const [,place,slot] = sessions[active];
  return <div className="sample-pulse">
    <div className="pulse-brand"><Sun aria-hidden="true"/>Daywell <span>Family practice</span></div>
    <div className="pulse-illustration" aria-hidden="true">
      <svg viewBox="0 0 600 190" fill="none">
        <path key={active} pathLength="1" stroke="currentColor" strokeWidth="4" strokeLinejoin="round"
          d="M-12 108H42L57 88 71 108H95L114 25 142 167 159 108H409L426 80 445 108H466L484 31 505 159 523 108H618"/>
      </svg>
      <Illustration name="pulse" width={840} height={630} />
    </div>
    <div className="pulse-schedule">
      <strong>Consulting hours</strong>
      <Choices label="Day of consultation" options={sessions.map(day => day[0])} active={active} choose={setActive}/>
      <div className="pulse-time" aria-live="polite" aria-atomic="true">
        <span><MapPin aria-hidden="true" />{place}</span>
        <span><Clock3 aria-hidden="true" />{slot}</span>
      </div>
    </div>
  </div>;
}

const treatments = [
  ["Check-up", "First visit · 30 min", "Meet your dentist and talk through your questions."],
  ["Cleaning", "Hygiene visit · 45 min", "Ask the desk which days the hygienist is in."],
  ["Braces", "Consultation · 40 min", "Meet the visiting orthodontist on Saturday."],
];

function Dentists() {
  const [active, setActive] = useState(0);
  return <div className="sample-enamel" data-treatment={active}>
    <div className="enamel-art" aria-hidden="true">
      <b>Floss!</b>
      <div className="enamel-tooth" key={active}>
        <Illustration name="enamel" width={840} height={840} />
        <Spark/><Spark/><Spark/>
      </div>
    </div>
    <Choices label="Explore a dental visit" options={treatments.map(t => t[0])} active={active} choose={setActive}/>
    <div className="sample-answer" aria-live="polite" aria-atomic="true">
      <strong>{treatments[active][1]}</strong>
      <span>{treatments[active][2]}</span>
    </div>
  </div>;
}

const dishes = [
  { image: "margherita", name: "Margherita", note: "Tomato, mozzarella & basil", price: 425 },
  { image: "pasta", name: "Rigatoni", note: "Chilli, tomato cream & parmesan", price: 495 },
  { image: "burrata", name: "Burrata", note: "Heirloom tomatoes & basil pesto", price: 545 },
];

const looks = [
  { image: "bob", name: "The blunt bob", note: "Cut & finish · 45 min", price: 1200 },
  { image: "waves", name: "Copper waves", note: "Balayage · 3 hours", price: 4800 },
  { image: "curl", name: "Curly layers", note: "Dry cut · 75 min", price: 1800 },
];

function Gallery({ salon = false }: { salon?: boolean }) {
  const items = salon ? looks : dishes;
  const [index, setIndex] = useState(0);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const item = items[index];
  const label = salon ? "hairstyle" : "dish";

  function step(by: number) {
    setIndex(current => (current + by + items.length) % items.length);
  }

  return <div className={salon ? "sample-muse" : "sample-menu"} role="group"
    aria-label={salon ? "Salon lookbook" : "Restaurant menu"}
    onKeyDown={event => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      step(event.key === "ArrowRight" ? 1 : -1);
    }}>
    <div className="sample-plates"
      onTouchStart={event => {
        const touch = event.touches[0];
        swipe.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
      }}
      onTouchCancel={() => { swipe.current = null }}
      onTouchEnd={event => {
        if (!swipe.current) return;
        const touch = event.changedTouches[0];
        const dx = touch.clientX - swipe.current.x;
        if (Math.abs(dx) > Math.max(35, Math.abs(touch.clientY - swipe.current.y) * 1.4)) step(dx < 0 ? 1 : -1);
        swipe.current = null;
      }}>
      {items.map(({ image }, i) =>
        <picture key={image}>
          {!salon && <source type="image/avif" media="(max-width: 560px)" srcSet={"/guides/" + image + "-sm.avif"}/>}
          <img src={"/guides/" + image + ".webp"} width={840} height={salon ? 1050 : 840}
            data-current={index === i} alt="" draggable={false} decoding="async"
            loading={i === 0 ? "eager" : "lazy"} fetchPriority={i === 0 ? "high" : "low"}/>
        </picture>
      )}
    </div>
    <div className="sample-masthead" aria-hidden="true">{salon ? <>Muse<span>Salon</span></> : "Pomodoro"}</div>
    <div className="sample-pager">
      <button type="button" aria-label={"Previous " + label} onClick={() => step(-1)}><ArrowLeft aria-hidden="true"/></button>
      <div aria-live="polite" aria-atomic="true">
        <div key={item.image}>
          <strong>{item.name}</strong>
          <span>{item.note}</span>
          <b>{salon && "From "}{rupees(item.price)}</b>
        </div>
      </div>
      <button type="button" aria-label={"Next " + label} onClick={() => step(1)}><ArrowRight aria-hidden="true"/></button>
    </div>
  </div>;
}

const shop = [
  ["Visit", "Find us at 7 Rose Lane", "Open Tuesday to Sunday, 9 am to 7 pm."],
  ["Delivery", "Flowers to your door", "Order by noon for local delivery today."],
  ["Events", "Request a flower quote", "Share your date, venue and favourite colours."],
];

function Shop() {
  const [active, setActive] = useState(0);
  return <div className="sample-shop" data-purpose={active}>
    <div className="shop-sign" aria-hidden="true"><Flower2 /> Posy <span>Local florist</span></div>
    <div className="shop-art" aria-hidden="true">
      <div key={active}>{active === 0 ? <MapPin/> : active === 1 ? <Clock3/> : <Flower2/>}</div>
      <Illustration name="storefront" width={1000} height={1000} />
    </div>
    <div className="shop-counter">
      <Choices label="What brings you here?" options={shop.map(s => s[0])} active={active} choose={setActive} />
      <div className="sample-answer" aria-live="polite" aria-atomic="true">
        <strong>{shop[active][1]}</strong>
        <span>{shop[active][2]}</span>
      </div>
    </div>
  </div>;
}

const scenes = {
  physio: Physio, doctors: Doctors, dentists: Dentists, restaurants: Gallery, salons: () => <Gallery salon/>, business: Shop,
};

function trackPointer(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const frame = event.currentTarget;
  const rect = frame.getBoundingClientRect();
  frame.style.setProperty("--mx", String((event.clientX - rect.left) / rect.width - .5));
  frame.style.setProperty("--my", String((event.clientY - rect.top) / rect.height - .5));
}

export function Sample({ id }: { id: Exclude<GuideId, "budget"> }) {
  const Scene = scenes[id];
  return <div className="guide-sample" data-nosnippet="" onPointerMove={trackPointer} onPointerLeave={event => {
    event.currentTarget.style.removeProperty("--mx");
    event.currentTarget.style.removeProperty("--my");
  }}>
    <Scene />
  </div>;
}
