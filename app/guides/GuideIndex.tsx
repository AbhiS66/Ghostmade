import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Calculator, FilePenLine, QrCode } from "lucide-react";
import { directory } from "./directory";
import "./index.css";

export function GuideIndex() {
  return <section className="guide-index wrap" id="businesses" aria-labelledby="guide-index-title">
    <h2 className="section-title" id="guide-index-title">Websites for<span>…</span></h2>
    <nav aria-label="Website design by business">
      {directory.filter(item => item.id !== "budget").map(({ id, label, slug, art }) => (
        <Link key={slug} href={"/" + slug} prefetch={false} data-business={id}>
          <Image src={"/guides/thumbs/" + art + ".webp"} unoptimized width={84} height={84} alt="" />
          {label}
          <ArrowUpRight aria-hidden="true" />
        </Link>
      ))}
    </nav>
    <div className="guide-resources">
      <p>See how we designed three clinic sites for different neighbourhoods in our <Link href="/website-design-mumbai">Mumbai website design guide</Link>.</p>
      <nav aria-label="Free website tools">
        <Link href="/affordable-website-design"><Calculator aria-hidden="true" />Website cost calculator</Link>
        <Link href="/website-brief-template"><FilePenLine aria-hidden="true" />Website brief template</Link>
        <Link href="/whatsapp-link-generator"><QrCode aria-hidden="true" />WhatsApp link generator</Link>
      </nav>
    </div>
  </section>;
}
