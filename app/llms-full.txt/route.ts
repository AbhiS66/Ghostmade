import { effectPricing } from "@/lib/effects";
import { salesEmail, siteUrl } from "@/lib/site";
import { projects, projectUrl } from "../portfolio/projects";
import { services } from "../services/content";
import { resources } from "../search";
import { guides } from "../guides/content";

export const dynamic = "force-static";

export function GET() {
  const content = [
    "# Ghostmade",
    `Independent web design and development studio. Prices are in Indian rupees. Project enquiries: ${salesEmail} or ${siteUrl}/#contact.`,
    `## [Client websites](${siteUrl}/portfolio)`,
    ...projects.map(p => `- [${p.name}](${projectUrl(p)}): ${p.description}`),
    ...services.flatMap(service => [
      `## [${service.title}](${siteUrl}${service.path})`,
      service.intro,
      ...service.sections.map(([q, a]) => `### ${q}\n\n${a}`),
    ]),
    ...resources.map(page => `## [${page.title.split(" | ")[0]}](${siteUrl}${page.path})\n\n${page.description}`),
    "## Website planning guides",
    "The interactive examples use illustrative details and prices. Only the projects in Client websites represent live client work.",
    ...guides.flatMap(guide => [
      `## [${guide.headline.join(" ")}](${siteUrl}${guide.path})`,
      guide.intro,
      ...[...guide.steps, ...guide.questions].map(([heading, text]) => `### ${heading}\n\n${text}`),
    ]),
    `The interactive concepts at ${siteUrl}/#work are demonstrations. Explore ${siteUrl}/#playground. ${effectPricing}`,
  ].join("\n\n");
  return new Response(content, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
