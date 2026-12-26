import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowUpRight, Plus } from "lucide-react";
import { salesEmail } from "@/lib/site";
import { Logo } from "../studio/marks";
import { ThemeSwitch } from "../studio/Hero";
import { guideGraph, JsonLd, pageMetadata } from "../seo";
import { projects, projectUrl } from "../portfolio/projects";
import { guides } from "../guides/content";
import { GuideStudio } from "../guides/GuideStudio";
import "../guides/guide.css";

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
  return pageMetadata(guide.path, guide.title + " | Ghostmade", guide.description, "/guides/" + guide.id + ".jpg");
}

function ClientWork() {
  return <section className="guide-clients">
    <h2>Three Mumbai physiotherapy websites we built.</h2>
    <div>
      {projects.map(project => (
        <a key={project.slug} href={projectUrl(project)} target="_blank" rel="noopener noreferrer">
          <Image src={"/portfolio/" + project.slug + ".webp"} width={1440} height={932} alt="" loading="lazy" unoptimized />
          <h3>{project.name} <ArrowUpRight aria-hidden="true" /></h3>
          <p>{project.description}</p>
        </a>
      ))}
    </div>
    <Link className="text-link" href="/portfolio">Compare desktop and mobile designs</Link>
  </section>;
}

export default async function GuidePage(props: Props) {
  const guide = await getGuide(props);
  const { id, headline, intro, tryIt, project } = guide;
  const budget = id === "budget";
  return <div className="guide-page" data-guide={id}>
    <JsonLd graph={guideGraph(guide)} />
    <a className="skip" href="#main">Skip to content</a>
    <header>
      <Logo href="/" />
      <nav aria-label="Studio">
        <Link href="/portfolio">Portfolio</Link>
        <Link href="/#businesses">Industries</Link>
        <Link href="/#pricing">Pricing</Link>
      </nav>
      <ThemeSwitch />
    </header>
    <main id="main">
      <GuideStudio key={id} guide={{ id, headline, intro, tryIt, project }} scope={<>
        <h2>{budget ? "Ready to plan a budget?" : "What do you need built?"}</h2>
        {budget ? <p>Start with the <a href="#estimate">cost calculator</a>, or tell us about the job at <a href={"mailto:" + salesEmail}>{salesEmail}</a>.</p> :
          <p>A <Link href="/services/website-design">₹999 website</Link> covers 1–4 pages with your text, photos, map and contact links. Preview it free and pay if you approve. We connect an existing domain for free. Registration, renewals and interactive effects cost extra. We’ll discuss hosting before you commit.</p>}
        <p>Need a login and database? A <Link href="/services/website-dashboard">₹4,999 dashboard</Link> handles one workflow. For integrations and multiple workflows, we estimate <Link href="/services/custom-software">custom development</Link> at ₹1,200 an hour with an agreed cap.</p>
      </>}>
      {id === "physio" && <ClientWork />}
      <section className="guide-outline" id="plan">
        <div>
          <h2>{guide.outline}</h2>
          <Link className="text-link" href={budget ? "/#pricing" : "/services/website-design"}>
            {budget ? "Compare all three plans" : "What the ₹999 website includes"}
          </Link>
        </div>
        <ol>
          {guide.steps.map(([name, text]) => <li key={name}>
            <h3>{name}</h3><p>{text}</p>
          </li>)}
        </ol>
      </section>
      <section className="guide-answers">
        <h2>Good questions<span>.</span></h2>
        <div>
          {guide.questions.map(([question, text]) => <details key={question}>
            <summary>{question}<Plus aria-hidden="true" /></summary>
            <p>{text}</p>
          </details>)}
        </div>
      </section>
      </GuideStudio>
    </main>
    <footer>
      <nav aria-label="More website guides">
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
