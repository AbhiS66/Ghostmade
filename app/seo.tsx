import type { Metadata } from "next";
import { salesEmail, siteUrl } from "@/lib/site";
import { services, type Service } from "./services/content";
import type { Guide } from "./guides/content";

export function pageMetadata(path: string, title: string, description: string, image = "/images/share.jpg"): Metadata {
  const url = siteUrl + path;
  const images = [{ url: siteUrl + image, width: 1200, height: 630, alt: title }];
  return {
    title, description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website", siteName: "Ghostmade", locale: "en_IN", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

const studio = {
  "@type": "Organization",
  "@id": siteUrl + "/#studio",
  name: "Ghostmade",
  url: siteUrl + "/",
  logo: siteUrl + "/icon-512.png",
  email: salesEmail,
};

function offer(service: Service) {
  const price = { price: service.amount, priceCurrency: "INR" };
  return {
    "@type": "Offer",
    url: siteUrl + service.path,
    ...(service.id === "custom"
      ? { priceSpecification: { "@type": "UnitPriceSpecification", ...price, unitCode: "HUR", unitText: "hour" } }
      : price),
  };
}

export function websiteGraph() {
  return [
    { ...studio, makesOffer: services.map(service => ({
      ...offer(service),
      itemOffered: { "@type": "Service", name: service.heading, "@id": siteUrl + service.path + "#service" },
    })) },
    {
      "@type": "WebSite", name: studio.name, url: studio.url,
      inLanguage: "en-IN", publisher: { "@id": studio["@id"] },
    },
  ];
}

function breadcrumbs(url: string, name: string) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: studio.name, item: studio.url },
      { "@type": "ListItem", position: 2, name, item: url },
    ],
  };
}

export function serviceGraph(service: Service) {
  const url = siteUrl + service.path;
  return [
    studio,
    {
      "@type": "Service", "@id": url + "#service", url,
      name: service.heading, description: service.description,
      provider: { "@id": studio["@id"] }, offers: offer(service),
    },
    breadcrumbs(url, service.heading),
  ];
}

export function guideGraph(guide: Guide) {
  const url = siteUrl + guide.path;
  const name = guide.headline.join(" ");
  const website = services.find(service => service.id === "website")!;
  return [
    studio,
    {
      "@type": "WebPage", "@id": url, url, name, inLanguage: "en-IN",
      description: guide.description, publisher: { "@id": studio["@id"] },
      image: siteUrl + "/guides/" + guide.id + ".jpg",
      mainEntity: guide.id === "budget" ? {
        "@type": "ItemList", name: "Website design prices",
        itemListElement: services.map((service, index) => ({
          "@type": "ListItem", position: index + 1,
          item: { "@type": "Service", "@id": siteUrl + service.path + "#service", name: service.heading, offers: offer(service) },
        })),
      } : {
        "@type": "Service", name, url, serviceType: "Website design",
        provider: { "@id": studio["@id"] }, offers: offer(website),
        audience: { "@type": "BusinessAudience", audienceType: guide.label },
      },
    },
    breadcrumbs(url, name),
  ];
}

export function JsonLd({ graph }: { graph: object[] }) {
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json.replace(/</g, "\\u003c") }} />;
}
