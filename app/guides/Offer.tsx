import type { ReactNode } from "react";
import Link from "next/link";
import { effectPricing } from "@/lib/effects";
import type { Guide } from "./content";

export type Edition = { guide: Guide; example: ReactNode };

export function Offer() {
  return <div className="guide-offer">
    <p>The <Link href="/services/website-design">₹999 build</Link> covers 1–4 pages with your copy, photos, map and contact links. See the whole website in a free private preview. Pay only if you approve.</p>
    <p>Taking enquiries by chat? <Link href="/whatsapp-link-generator">Create a free WhatsApp link</Link> for your site.</p>
    <p>{effectPricing} <Link href="/#playground">Try the effects</Link></p>
    <p>We connect an existing domain free. New domain fees and hosting are separate. For a login and one workflow, see the <Link href="/services/website-dashboard">₹4,999 dashboard</Link>. We quote <Link href="/services/custom-software">custom work</Link> at ₹1,200 an hour with an agreed cap.</p>
  </div>;
}
