import { siteUrl } from "@/lib/site";
import { JsonLd, pageMetadata } from "../seo";
import { projects, projectUrl } from "./projects";
import { Portfolio } from "./Portfolio";
import "./portfolio.css";

export const metadata = pageMetadata(
  "/portfolio",
  "Web Design Portfolio | Ghostmade Client Work",
  "Explore Ghostmade’s websites for three Mumbai physiotherapy businesses. Compare desktop and mobile designs for My Rehab Physio, PhysioNOW and Adapt Physiotherapy.",
  "/images/portfolio.jpg",
);

export default function PortfolioPage() {
  return <>
    <JsonLd graph={[{
      "@type": "CollectionPage",
      url: siteUrl + "/portfolio",
      name: "Ghostmade client work",
      author: { "@type": "Organization", name: "Ghostmade", url: siteUrl + "/" },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: projects.map((project, i) => ({
          "@type": "ListItem", position: i + 1,
          item: {
            "@type": "WebSite", name: project.name, url: projectUrl(project),
            description: project.description, image: siteUrl + "/portfolio/" + project.slug + ".webp",
          },
        })),
      },
    }]} />
    <Portfolio />
  </>;
}
