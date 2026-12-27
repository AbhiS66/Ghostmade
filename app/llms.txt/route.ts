import { effectPricing } from "@/lib/effects";
import { salesEmail, siteUrl } from "@/lib/site";
import { services } from "../services/content";
import { projects } from "../portfolio/projects";
import { resources } from "../search";
import { guides } from "../guides/content";

export const dynamic = "force-static";

export function GET() {
  const links = services.map(s => `- [${s.heading}](${siteUrl}${s.path}): ${s.description}`);
  const content = `# Ghostmade

> Ghostmade is an independent web design and development studio. Prices are in Indian rupees (INR).

The free private preview applies to the ₹999 website only. Pay if you approve the preview. Connecting an existing domain is free. New domain fees are separate. ${effectPricing}

## Services

${links.join("\n")}

## Local work and free tools

${resources.map(page => `- [${page.title.split(" | ")[0]}](${siteUrl}${page.path}): ${page.description}`).join("\n")}

## Website planning guides

${guides.map(g => `- [${g.headline.join(" ")}](${siteUrl}${g.path}): ${g.description}`).join("\n")}

## Studio

- [Ghostmade](${siteUrl}/): Explore the studio and start a project.
- [Client portfolio](${siteUrl}/portfolio): Live business websites for ${projects.map(project => project.name).join(", ")}.
- [Compare prices](${siteUrl}/#pricing): Package scope and exclusions.
- [Interactive website concepts](${siteUrl}/#work): Sample designs. The demos do not take live orders or bookings.
- [Playground](${siteUrl}/#playground): Explore the included effects and add favourites to your brief.
- [Common questions](${siteUrl}/#faq): Preview, domain, hosting and billing details.
- [Project enquiries](${siteUrl}/#contact): Send a project brief or email ${salesEmail}.

## Optional

- [Full service details and client work](${siteUrl}/llms-full.txt): Plain text with project examples, scope and pricing.
`;
  return new Response(content, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
