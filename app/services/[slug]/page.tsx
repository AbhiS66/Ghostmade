import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { salesEmail } from "@/lib/site";
import { servicePage } from "../../search";
import { JsonLd, pageMetadata, serviceGraph } from "../../seo";
import { ThemeSwitch } from "../../studio/Hero";
import { Logo } from "../../studio/marks";
import { services } from "../content";
import { ServiceHero } from "./ServiceHero";
import "./service.css";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return services.map(({ slug }) => ({ slug }));
}

async function getService({ params }: Props) {
  const { slug } = await params;
  return services.find(service => service.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const service = await getService(props);
  return pageMetadata(servicePage(service));
}

export default async function ServicePage(props: Props) {
  const service = await getService(props);
  const { sections, ...hero } = service;
  return <div className="service-page wrap">
    <JsonLd graph={serviceGraph(service)} />
    <header>
      <Logo href="/" />
      <Link className="text-link" href="/#pricing">Compare plans</Link>
      <ThemeSwitch />
    </header>
    <main>
      <ServiceHero service={hero} />
      {sections.map(([heading, text]) => <section key={heading} className="service-answer">
        <h2>{heading}</h2>
        <p>{text}</p>
      </section>)}
    </main>
    <footer>
      <a className="text-link" href={"mailto:"+salesEmail}>{salesEmail}</a>
      <nav aria-label="Other services">
        <Link href="/website-brief-template">Write a website brief <ArrowUpRight size={18} aria-hidden="true" /></Link>
        {service.id === "website" && <Link href="/website-design-mumbai">Mumbai client examples <ArrowUpRight size={18} aria-hidden="true" /></Link>}
        <Link href="/#businesses">Browse industries <ArrowUpRight size={18} aria-hidden="true" /></Link>
        <Link href="/affordable-website-design">Cost calculator <ArrowUpRight size={18} aria-hidden="true" /></Link>
        {services.filter(other => other.id !== service.id).map(other =>
          <a key={other.id} href={other.path}>{other.heading} <ArrowUpRight size={18} aria-hidden="true" /></a>
        )}
      </nav>
    </footer>
  </div>;
}
