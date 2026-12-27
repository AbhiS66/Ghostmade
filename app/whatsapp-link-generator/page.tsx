import Link from "next/link";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { Logo } from "../studio/marks";
import { ThemeSwitch } from "../studio/Hero";
import { JsonLd, pageMetadata, toolGraph } from "../seo";
import { whatsapp } from "../search";
import { LinkMaker } from "./LinkMaker";
import "./chat.css";

export const metadata = pageMetadata(whatsapp);

export default function WhatsAppLinks() {
  return <div className="chat-shop">
    <JsonLd graph={toolGraph(whatsapp, "WhatsApp link and QR code generator")} />
    <a href="#business-number" className="skip">Skip to number</a>
    <header><Logo href="/" /><Link href="/website-for-small-businesses">Business websites</Link><ThemeSwitch /></header>
    <main>
      <div className="chat-title">
        <span><MessageCircle aria-hidden="true" size={18}/> Free business tool · India</span>
        <h1>WhatsApp link<br/> <em>generator.</em></h1>
        <p>Turn your business number into a click-to-chat link and a printable QR code. Write the first line for your customer. They decide when to send it.</p>
      </div>
      <LinkMaker />
      <noscript>Enable JavaScript for the generator or use the manual link format below.</noscript>
      <section className="chat-manual">
        <h2>How to make a WhatsApp link with a message</h2>
        <div>
          <h3>1. Put the country code first</h3>
          <p>For an Indian mobile, use <code>https://wa.me/91XXXXXXXXXX</code>. Replace the ten Xs with the mobile number registered on WhatsApp. Remove spaces, the plus sign and any leading trunk zero.</p>
          <h3>2. Add a draft, if useful</h3>
          <p>Append <code>?text=Hi%20there</code> to start with “Hi there”. The generator handles spaces, line breaks, Hindi, Marathi and emoji. Keep it short so a printed code stays easy to scan.</p>
          <h3>3. Try it on another phone</h3>
          <p>Check the contact name and the draft. The link can’t tell you whether the number has a WhatsApp account. For print, keep the white border and scan a proof at its final size.</p>
          <a href="https://faq.whatsapp.com/5913398998672934" rel="noreferrer">WhatsApp’s click-to-chat instructions <ArrowUpRight aria-hidden="true" size={18}/></a>
        </div>
      </section>
      <section className="chat-uses">
        <h2>Where will people scan it?</h2>
        <div>
          <article><h3>On a menu</h3><p>“Hi, can I pick up two lunch boxes at 1 pm?” opens a conversation. If prices change often, put the menu on a permanent webpage and add this chat link below each dish.</p><Link href="/website-for-restaurants">Explore a restaurant menu</Link></article>
          <article><h3>At reception</h3><p>“Can I check the next opening at the Fort branch?” tells the desk which calendar to use. Keep medical details out of a public link.</p><Link href="/website-for-physiotherapists">Plan a clinic website</Link></article>
          <article><h3>In an Instagram bio</h3><p>“I saw your short bob on Instagram. Can I check the price?” gives a stylist a starting point. Add a service gallery when people ask to see more styles.</p><Link href="/website-for-salons">Try a salon lookbook</Link></article>
        </div>
      </section>
      <section className="chat-manual">
        <h2>Before you print</h2>
        <div>
          <h3>Can I change the number later?</h3>
          <p>The PNG contains the exact link you created. Changing the number or message means making a new code. For permanent signs, consider a QR code pointing to a page you own where you can update the contact link.</p>
          <h3>Will this confirm a booking?</h3>
          <p>The customer still needs to send the message and your team needs to reply. For a shared queue where staff can accept or decline requests, <Link href="/services/website-dashboard">try a booking dashboard</Link>.</p>
        </div>
      </section>
    </main>
    <footer><p>Want a page with prices, photos and a WhatsApp button?</p><Link className="button dark" href="/services/website-design">See the ₹999 website <ArrowUpRight aria-hidden="true" size={19}/></Link></footer>
  </div>;
}
