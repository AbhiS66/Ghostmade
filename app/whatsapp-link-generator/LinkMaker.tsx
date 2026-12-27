"use client";

import { useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { ArrowUpRight, Copy, Download, Scan } from "lucide-react";
import { Ghost } from "../studio/marks";

const greetings = [
  ["Quote", "Hi! Could you share a quote for a job in my area?"],
  ["Appointment", "Hi! Could I check the next available appointment at your clinic?"],
  ["Pickup", "Hi! I’d like to place a pickup order. Can you confirm the total and pickup time?"],
  ["Salon", "Hi! Could I check the price and next available slot for a haircut?"],
] as const;

function numberForChat(value: string) {
  const compact = value.replace(/[\s().-]/g, "");
  const match = /^(?:\+91|0091|91|0)?([6-9]\d{9})$/.exec(compact);
  return match ? "91" + match[1] : "";
}

export function LinkMaker() {
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState<string>(greetings[0][1]);
  const [feedback, setFeedback] = useState("");
  const [touched, setTouched] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const linkField = useRef<HTMLInputElement>(null);
  const digits = numberForChat(phone);
  const draft = message.trim();
  const url = digits ? "https://wa.me/" + digits + (draft ? "?" + new URLSearchParams({ text: draft }).toString().replaceAll("+", "%20") : "") : "";
  const invalid = touched && !!phone.trim() && !digits;

  function edit(text: string) {
    setMessage(text);
    setFeedback("");
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setFeedback("Link copied.");
    } catch {
      linkField.current?.select();
      setFeedback("Link selected. Use your device’s Copy command.");
    }
  }
  function download() {
    if (!canvas.current) return;
    const link = document.createElement("a");
    link.href = canvas.current.toDataURL("image/png");
    link.download = "whatsapp-qr.png";
    link.click();
    setFeedback("QR ready. Scan the saved image before printing.");
  }

  return <section className="chat-maker" aria-label="Create a WhatsApp link">
    <div className="chat-entry">
      <label htmlFor="business-number">Indian WhatsApp number</label>
      <input id="business-number" type="tel" inputMode="tel" autoComplete="off" maxLength={25}
        aria-invalid={invalid} aria-describedby="number-hint" placeholder="+91  •••••  •••••"
        value={phone} onBlur={() => setTouched(true)} onChange={e => { setPhone(e.target.value); setFeedback(""); }} />
      <p id="number-hint" role="status">{invalid ? "Check the number. Use 10 mobile digits, with or without +91." : "Enter 10 mobile digits. We’ll add +91 if needed."}</p>
      <label htmlFor="chat-message">Opening message <small>Optional</small></label>
      <div className="chat-presets" role="group" aria-label="Message examples">
        {greetings.map(([label, text]) => <button key={label} type="button" aria-pressed={message === text}
          onClick={() => edit(text)}>{label}</button>)}
      </div>
      <textarea id="chat-message" rows={4} value={message} maxLength={160}
        onChange={e => edit(e.target.value)} placeholder="Leave blank to open an empty chat" />
      <div className="chat-counter">
        <button type="button" onClick={() => edit("")}>Clear message</button>
        <span>{message.length} / 160</span>
      </div>
      <p>Your number and draft stay in this browser while you create the link. Anyone with the link or QR code can read both.</p>
    </div>
    <div className="chat-output">
      <div className="chat-tag">
        <div className="chat-tag-head"><Ghost /> <span>Scan to chat</span> <Scan aria-hidden="true"/></div>
        <div className="chat-qr">
          {url ? <QRCodeCanvas value={url} marginSize={4} level="M" size={1024} ref={canvas}
            role="img" aria-label="WhatsApp QR code for the link below" /> :
            <div><Ghost smile/><span>Enter a number<br/>to see your QR</span></div>}
        </div>
        <span>{digits ? "+91 " + digits.slice(2,7) + " " + digits.slice(7) : "WhatsApp · India"}</span>
      </div>
      <label htmlFor="chat-url">Your WhatsApp link</label>
      <input id="chat-url" type="text" readOnly value={url} placeholder="https://wa.me/91…" onFocus={e => e.target.select()} />
      <div className="chat-actions">
        <button type="button" disabled={!url} onClick={copy}><Copy size={17} aria-hidden="true"/>Copy link</button>
        <button type="button" disabled={!url} onClick={download}><Download size={18} aria-hidden="true"/>QR (PNG)</button>
      </div>
      <p role="status">{feedback || (url ? "Ready to try. Check the recipient first." : "Add a valid number to enable both actions.")}</p>
      {url && <a href={url} target="_blank" rel="noopener noreferrer" className="chat-open">Open in WhatsApp <ArrowUpRight size={17} aria-hidden="true" /></a>}
    </div>
  </section>;
}
