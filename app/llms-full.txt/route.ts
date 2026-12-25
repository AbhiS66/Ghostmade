import { salesEmail, siteUrl } from "@/lib/site";
import { projects, projectUrl } from "../portfolio/projects";
import { services } from "../services/content";

export const dynamic = "force-static";

export function GET() {
  const content = [
    "# Ghostmade",
    `Independent web design and development studio. Prices are in Indian rupees. Project enquiries: ${salesEmail} or ${siteUrl}/#contact.`,
    "## Client websites",
    ...projects.map(p => `- [${p.name}](${projectUrl(p)}): ${p.description}`),
    ...services.flatMap(service => [
      `## [${service.title}](${siteUrl}${service.path})`,
      service.intro,
      ...service.sections.map(([q, a]) => `### ${q}\n\n${a}`),
    ]),
    `The interactive concepts at ${siteUrl}/#work are demonstrations. The effects at ${siteUrl}/#playground are quoted separately.`,
  ].join("\n\n");
  return new Response(content, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
