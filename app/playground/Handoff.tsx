"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { RotateCcw, Shuffle } from "lucide-react";
import { Ghost, Rays, Spark } from "../studio/marks";

const drops = [
  { image: "gulp", first: "Mango", second: "Soda", price: "₹80" },
  { image: "croissant", first: "Butter", second: "Twist", price: "₹145" },
  { image: "phones", first: "Mono", second: "Air", price: "₹3,999" },
  { image: "ghost", first: "Tiny", second: "Ghost", price: "₹0" },
];

export function Handoff() {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"loading" | "ready" | "error">("loading");
  const [reduced, setReduced] = useState(false);
  const [covered, setCovered] = useState(true);
  const ticket = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const frame = useRef(0);
  const item = drops[index];

  // This is a timeline for the effect, never a network progress indicator.
  // Keep its thumb and the moving mask in sync without rendering React per frame.
  function draw(value: number) {
    if (!ticket.current || !slider.current) return;
    const position = Math.round(value * 100);
    ticket.current.toggleAttribute("data-covered", value === 0);
    ticket.current.style.setProperty("--front", 122 * value - 11 + "%");
    slider.current.value = String(position);
    slider.current.setAttribute(
      "aria-valuetext",
      position === 0
        ? "Loading skeleton"
        : position === 100
          ? "Product shown"
          : position + "% revealed",
    );
    slider.current.style.setProperty("--revealed", position + "%");
  }

  function scrub(value: number) {
    cancelAnimationFrame(frame.current);
    draw(value);
    setCovered(value === 0);
  }

  function replay() {
    scrub(0);
    let start = 0;
    function tick(now: number) {
      if (!start) start = now;
      const t = Math.max(0, Math.min(1, (now - start - 700) / 1900));
      draw(t * t * (3 - 2 * t));
      if (t < 1) frame.current = requestAnimationFrame(tick);
      else setCovered(false);
    }
    frame.current = requestAnimationFrame(tick);
  }

  const onMotionChange = useEffectEvent((matches: boolean) => {
    setReduced(matches);
    if (matches && phase === "ready") scrub(1);
  });
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => onMotionChange(media.matches);
    media.addEventListener("change", update);
    return () => {
      media.removeEventListener("change", update);
      cancelAnimationFrame(frame.current);
    };
  }, []);

  function nextDrop() {
    scrub(0);
    setPhase("loading");
    const offset = 1 + Math.floor(Math.random() * (drops.length - 1));
    setIndex((i) => (i + offset) % drops.length);
  }

  const label =
    "Ghost Mart, " + item.first + " " + item.second + ", " + item.price;
  return (
    <div className="handoff" data-drop={item.image}>
      <div className="handoff-stage">
        <div className="handoff-shadow">
          <div className="handoff-ticket" ref={ticket} aria-hidden="true">
            {/* The image, typography and skeleton use the same layout at every size. */}
            {[false, true].map((placeholder) => (
              <div
                key={String(placeholder)}
                className={
                  "handoff-face" + (placeholder ? " handoff-cover" : "")
                }
              >
                <div className="handoff-art">
                  {!placeholder && (
                    <>
                      <Rays />
                      <Spark />
                      <img
                        key={item.image}
                        src={"/images/" + item.image + "-sm.webp"}
                        alt=""
                        draggable={false}
                        onLoad={async (event) => {
                          const img = event.currentTarget;
                          await img.decode?.().catch(() => {});
                          if (!img.isConnected) return;
                          const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
                          setReduced(reduce);
                          setPhase("ready");
                          if (reduce) scrub(1);
                          else replay();
                        }}
                        onError={() => setPhase("error")}
                      />
                    </>
                  )}
                </div>
                <div className="handoff-details">
                  <div className="handoff-brand">
                    <Ghost />
                    Ghost Mart
                  </div>
                  <div className="handoff-product">
                    <span>{item.first}</span>
                    <span>{item.second}</span>
                  </div>
                  <div className="handoff-code">
                    <b>{item.price}</b>
                    <i />
                  </div>
                </div>
              </div>
            ))}
            <div className="handoff-glint" />
          </div>
        </div>
        <div
          role="status"
          className={phase === "error" ? "handoff-error" : "sr-only"}
        >
          {phase === "error"
            ? "Missing picture. Shuffle to try another."
            : phase === "loading"
              ? "Loading the next item"
              : label}
        </div>
      </div>
      <div className="handoff-tools">
        <button
          className="stage-action"
          disabled={phase !== "ready"}
          onClick={reduced ? () => scrub(covered ? 1 : 0) : replay}
        >
          <RotateCcw size={17} aria-hidden="true" />
          {reduced ? (covered ? "Reveal" : "Skeleton") : "Replay"}
        </button>
        <input
          ref={slider}
          type="range"
          aria-label="Scrub the skeleton handoff"
          defaultValue="0"
          min="0"
          max="100"
          step="1"
          disabled={phase !== "ready"}
          onPointerDown={(e) => scrub(e.currentTarget.valueAsNumber / 100)}
          onInput={(e) => scrub(e.currentTarget.valueAsNumber / 100)}
        />
        <button
          className="stage-action"
          onClick={nextDrop}
          aria-label="Shuffle products"
          title="Shuffle products"
        >
          <Shuffle size={17} aria-hidden="true" />
          <span>Shuffle</span>
        </button>
      </div>
    </div>
  );
}
