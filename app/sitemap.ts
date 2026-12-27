import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { guidePage, home, resources, portfolio, servicePage } from "./search";
import { services } from "./services/content";
import { guides } from "./guides/content";
import { projects } from "./portfolio/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [home, portfolio, ...resources, ...services.map(servicePage), ...guides.map(guidePage)];
  const screens = projects.flatMap(({ slug }) => [
    "/portfolio/" + slug + ".webp", "/portfolio/" + slug + "-phone.webp",
  ]);
  return pages.map(page => ({
    url: siteUrl + page.path,
    images: [page.image, ...(page === portfolio ? screens : [])].map(image => siteUrl + image),
  }));
}
