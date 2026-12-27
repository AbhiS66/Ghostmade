"use client";

import Image from "next/image";
import { useState } from "react";
import { looks } from "./gallery";
import { rupees } from "../studio/data";

const services = [
  { name: "a blunt bob", stylist: "Tara" },
  { name: "copper waves", stylist: "Rhea" },
  { name: "curly layers", stylist: "Mira" },
];

export function ContactSheet() {
  const [index, choose] = useState(1);
  const item = looks[index];
  const service = services[index];
  return <div className="contact-sheet" data-nosnippet="">
    <div>Pick a look <span>Sample enquiry</span></div>
    <div className="salon-film" role="group" aria-label="Select a look for the sample enquiry">
      {looks.map((look,i) => <button key={look.image} type="button" aria-label={"0" + (i+1) + " " + look.name} aria-pressed={i === index}
        onClick={() => choose(i)}><Image src={"/guides/" + look.image + ".webp"} alt="" width={840} height={1050} unoptimized />
        <span aria-hidden="true">0{i+1}</span>
      </button>)}
    </div>
    <div className="salon-letter" aria-live="polite" aria-atomic="true">
      <div key={item.name}>
        <h3>{item.name}</h3>
        <span>{item.note} · From {rupees(item.price)}</span>
        <p>“Hi, I’ve saved the photo of {service.name}. Does {service.stylist} have time on Saturday? I’d love to check the price for my hair length.”</p>
      </div>
    </div>
  </div>;
}
