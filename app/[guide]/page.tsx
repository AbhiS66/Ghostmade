import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { salesEmail } from "@/lib/site";
import { Logo } from "../studio/marks";
import { ThemeSwitch } from "../studio/Hero";
import { guidePage } from "../search";
import { guideGraph, JsonLd, pageMetadata } from "../seo";
import { guides } from "../guides/content";
import { GuideStudio } from "../guides/GuideStudio";
import "../guides/guide.css";
import { Sample } from "../guides/Sample";
import { Physio } from "../guides/Physio";
import { Doctors } from "../guides/Doctors";
import { Dentists } from "../guides/Dentists";
import { Restaurants } from "../guides/Restaurants";
import { Salons } from "../guides/Salons";
import { Business } from "../guides/Business";
import { Budget } from "../guides/Budget";

const pages = { physio: Physio, doctors: Doctors, dentists: Dentists, restaurants: Restaurants, salons: Salons, business: Business };

type Props = { params: Promise<{ guide: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return guides.map(({ slug }) => ({ guide: slug }));
}

async function getGuide({ params }: Props) {
  const { guide } = await params;
  return guides.find(item => item.slug === guide) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const guide = await getGuide(props);
  return pageMetadata(guidePage(guide));
}

export default async function GuidePage(props: Props) {
  const guide = await getGuide(props);
  const { id } = guide;
  const Page = id === "budget" ? null : pages[id];
  return <div className="guide-page" data-guide={id}>
    <JsonLd graph={guideGraph(guide)} />
    <a className="skip" href="#main">Skip to content</a>
    <header className="guide-bar">
      <Logo href="/" />
      <nav aria-label="Studio">
        <Link href="/portfolio">Portfolio</Link>
        <Link href="/#businesses">Industries</Link>
        <Link href="/#pricing">Pricing</Link>
      </nav>
      <ThemeSwitch />
    </header>
    <main id="main">
      {id === "budget" ? <Budget guide={guide} /> : Page && (
        <GuideStudio key={id} project={guide.project}>
          <Page guide={guide} example={
            <figure className="guide-art" id="example">
              <Sample id={id} />
              <figcaption><span>Example</span>{guide.tryIt}</figcaption>
            </figure>
          } />
        </GuideStudio>
      )}
    </main>
    <footer className="guide-footer">
      <nav aria-label="More website guides">
        <Link href={"/website-brief-template" + (id === "budget" ? "" : "#" + id)} prefetch={false}>
          Free website brief template <ArrowUpRight aria-hidden="true" size={19}/>
        </Link>
        {guide.related.map(other => {
          const next = guides.find(g => g.id === other)!;
          return <Link key={other} href={next.path} prefetch={false}>
            {other === "budget" ? next.label : next.headline.join(" ")} <ArrowUpRight aria-hidden="true" size={19}/>
          </Link>;
        })}
      </nav>
      <a href={"mailto:" + salesEmail}>{salesEmail}</a>
    </footer>
  </div>;
}
