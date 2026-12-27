"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { rupees } from "../studio/data";
import { dishes } from "./gallery";

const slots = ["7 pm", "7:30 pm", "8 pm"];

export function Ticket() {
  const [dish, setDish] = useState(dishes[0]);
  const [count, setCount] = useState(1);
  const [time, setTime] = useState(slots[0]);
  return <div className="kitchen-ticket" data-nosnippet="">
    <div className="ticket-meta">Pomodoro <span>Pickup · Demo</span></div>
    <div className="ticket-menu" role="group" aria-label="Choose a dish">
      {dishes.map(item => <button key={item.name} type="button" aria-pressed={dish === item} onClick={() => setDish(item)}>
        <span>{item.name}</span><i/>{rupees(item.price)}
      </button>)}
    </div>
    <div className="ticket-quantity">
      Quantity
      <div>
        <button type="button" aria-label="Remove one" disabled={count === 1} onClick={() => setCount(count - 1)}><Minus size={17} /></button>
        <output>{count}</output>
        <button type="button" aria-label="Add one" disabled={count === 9} onClick={() => setCount(count + 1)}><Plus size={17} /></button>
      </div>
    </div>
    <div className="ticket-slots" role="group" aria-label="Pickup time">
      {slots.map(slot => <button key={slot} type="button" aria-pressed={time === slot} onClick={() => setTime(slot)}>{slot}</button>)}
    </div>
    <div className="ticket-message" aria-live="polite" aria-atomic="true">
      <div>Subtotal <strong>{rupees(count * dish.price)}</strong></div>
      <p key={dish.name + time + count}>“Hi! Can I pick up {count} × {dish.name} at {time} today?”</p>
    </div>
    <small>Sample only · No order is sent</small>
  </div>;
}
