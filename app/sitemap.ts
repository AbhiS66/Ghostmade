import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { services } from "./services/content";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/portfolio", ...services.map(service => service.path)].map(path => ({ url: siteUrl + path }));
}
