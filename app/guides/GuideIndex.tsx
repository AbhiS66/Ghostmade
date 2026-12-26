import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Calculator } from "lucide-react";
import { directory } from "./directory";
import "./index.css";

export function GuideIndex() {
  return <section className="guide-index wrap" id="businesses" aria-labelledby="guide-index-title">
    <h2 className="section-title" id="guide-index-title">Websites for<span>…</span></h2>
    <nav aria-label="Website design by business">
      {directory.map(({ id, label, slug, art }) => (
        <Link key={slug} href={"/" + slug} prefetch={false} data-business={id}>
          {art ? <Image src={"/guides/thumbs/" + art + ".webp"} unoptimized width={84} height={84} alt="" />
            : <Calculator aria-hidden="true" />}
          {label}
          <ArrowUpRight aria-hidden="true" />
        </Link>
      ))}
    </nav>
  </section>;
}
