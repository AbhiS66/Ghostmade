import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { services } from "./services/content";
import { guides } from "./guides/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/portfolio", ...services.map(s => s.path), ...guides.map(g => g.path)];
  return paths.map(path => ({ url: siteUrl + path }));
}
