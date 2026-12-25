export const directions=[
  {id:"pop",name:"Pop"},
  {id:"bloom",name:"Bloom"},
  {id:"volt",name:"Volt"},
  {id:"arcade",name:"Arcade"}
] as const;
export type Direction=typeof directions[number]["id"];
export const hourlyRate = 1200;
export const servicePlans = [
  { id: "website", slug: "website-design", label: "1–4 page website", amount: 999, action: "Get a free preview" },
  { id: "dashboard", slug: "website-dashboard", label: "Site + dashboard", amount: 4999, action: "Plan my dashboard" },
  { id: "custom", slug: "custom-software", label: "Custom system", amount: hourlyRate, action: "Get an estimate" },
] as const;
export const plans = [
  ...servicePlans.map(plan => ({ ...plan, price: rupees(plan.amount) })),
  { id: "unsure", label: "Help me decide", price: "", action: "Start a project" },
] as const;
export type Plan = typeof plans[number]["id"];

export const concepts = [
  { id: "ridge", name: "Offgrid", kind: "Cabin stays", label: "Try a date selector", alt: "A wooden cabin on a green mountainside in swirling mist" },
  { id: "croissant", name: "Crumb", kind: "Neighbourhood bakery", label: "Browse the bakery menu", alt: "A freshly baked, golden croissant" },
  { id: "stride", name: "Stride", kind: "Running club", label: "Pick a training run", alt: "An athlete in wraparound sunglasses sprinting on a track" },
  { id: "phones", name: "Mono", kind: "Audio shop", label: "Choose a finish", alt: "Over-ear headphones in brushed aluminium" },
  { id: "gulp", name: "Gulp!", kind: "Mango soda", label: "Build a soda pack", alt: "A bright orange Gulp mango soda can" },
] as const;
export type Concept = typeof concepts[number];
export type Example = Concept["id"];

export const effects = [
  { id:"particles", title:"Particle portrait", short:"Particles", note:"Stir the dots, or type a word to turn the ghost into a tiny billboard." },
  { id:"explode", title:"Exploded view", short:"Layers", note:"Drag to pull the camera apart. Tap a label to inspect the part up close." },
  { id:"compare", title:"Sketch to colour", short:"Reveal", note:"Slide across the mountains to turn a pencil sketch into a full-colour travel site." },
  { id:"type", title:"Gravity type", short:"Gravity", note:"Grab a letter, toss it around or flip gravity. Yes, the letters are insured." },
  { id:"paint", title:"Colour sweep", short:"Colour", note:"Switch finishes with a splash. Your customer can try them all without losing their place." },
  { id:"torch", title:"Spotlight reveal", short:"Spotlight", note:"Find three ghosts hidden in the hills. Move the beam, then tap each one." },
  { id:"handoff", title:"Skeleton handoff", short:"Shimmer", note:"Scrub the shimmer to turn a loading skeleton into a product. Shuffle for another surprise." },
  { id:"liquid", title:"Liquid lens", short:"Liquid", note:"Stir the pool or drop a pebble. We promise the can is still sealed." },
] as const;
export type Effect = typeof effects[number]["id"];

export function rupees(value:number){ return "₹" + value.toLocaleString("en-IN") }

export type StartBrief = (plan?: Plan, example?: Example) => void;
