import type { Metadata } from "next";
import { salesEmail, siteUrl } from "@/lib/site";
import { services, type Service } from "./services/content";
import type { Guide } from "./guides/content";
import { projects, projectUrl } from "./portfolio/projects";
import { guidePage, home, mumbai, portfolio, servicePage, type SearchPage } from "./search";

export function pageMetadata({ path, title, description, image, imageAlt }: SearchPage): Metadata {
  const url = siteUrl + path;
  const images = [{ url: siteUrl + image, width: 1200, height: 630, type: "image/jpeg", alt: imageAlt }];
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
  description: "Independent website design and custom software development for businesses in India.",
  areaServed: { "@type": "Country", name: "India" },
};

const publisher = { "@id": studio["@id"] };
const site = {
  "@type": "WebSite", "@id": siteUrl + "/#website",
  name: studio.name, url: studio.url, inLanguage: "en-IN", publisher,
};

function offer(service: Service) {
  const price = { price: service.amount, priceCurrency: "INR" };
  return {
    "@type": "Offer", url: siteUrl + service.path, name: service.heading, seller: publisher,
    ...(service.id === "custom"
      ? { priceSpecification: { "@type": "UnitPriceSpecification", ...price, unitCode: "HUR", unitText: "hour" } }
      : price),
  };
}

function serviceNode(service: Service) {
  const url = siteUrl + service.path;
  return {
    "@type": "Service", "@id": url + "#service", url,
    name: service.heading, description: service.description, areaServed: { "@type": "Country", name: "India" }, provider: publisher, offers: offer(service),
  };
}

// Keep the page, studio, service and image identities consistent across every entry point.
function pageGraph(page: SearchPage, name: string, mainEntity: object, type = "WebPage") {
  const url = siteUrl + page.path;
  const image = {
    "@type": "ImageObject", "@id": url + "#primaryimage", contentUrl: siteUrl + page.image,
    width: 1200, height: 630, caption: page.imageAlt,
  };
  const breadcrumb = page.path === "/" ? undefined : {
    "@type": "BreadcrumbList", "@id": url + "#breadcrumb",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: studio.name, item: studio.url },
      { "@type": "ListItem", position: 2, name, item: url },
    ],
  };
  return [
    studio, site, image,
    {
      "@type": type, "@id": url + "#webpage", url, name, inLanguage: "en-IN",
      description: page.description, publisher, isPartOf: { "@id": site["@id"] },
      primaryImageOfPage: { "@id": image["@id"] }, mainEntity, breadcrumb,
    },
  ];
}

export function websiteGraph() {
  return pageGraph(home, home.title, {
    "@type": "OfferCatalog", name: "Ghostmade services",
    itemListElement: services.map(service => ({
      ...offer(service),
      itemOffered: { "@type": "Service", name: service.heading, "@id": siteUrl + service.path + "#service" },
    })),
  });
}

export function portfolioGraph() {
  return pageGraph(portfolio, "Web design portfolio", {
    "@type": "ItemList", name: "Mumbai physiotherapy website designs",
    itemListElement: projects.map((project, i) => ({
      "@type": "ListItem", position: i + 1,
      item: {
        "@type": "WebSite", name: project.name, url: projectUrl(project),
        description: project.description,
        image: ["", "-phone"].map(suffix => siteUrl + "/portfolio/" + project.slug + suffix + ".webp"),
      },
    })),
  }, "CollectionPage");
}

export function serviceGraph(service: Service) {
  return pageGraph(servicePage(service), service.heading, serviceNode(service));
}

export function guideGraph(guide: Guide) {
  const name = guide.headline.join(" ");
  const website = services.find(service => service.id === "website")!;
  return pageGraph(guidePage(guide), name, guide.id === "budget" ? {
    "@type": "ItemList", name: "Website design prices",
    itemListElement: services.map((service, i) => ({
      "@type": "ListItem", position: i + 1, item: serviceNode(service),
    })),
  } : {
    "@type": "Service", "@id": siteUrl + guide.path + "#service", name, url: siteUrl + guide.path,
    serviceType: "Website design", provider: publisher, offers: offer(website),
    audience: { "@type": "BusinessAudience", audienceType: guide.label },
  });
}

export function mumbaiGraph() {
  return pageGraph(mumbai, "Website design in Mumbai", {
    "@type": "Service", "@id": siteUrl + mumbai.path + "#service", url: siteUrl + mumbai.path,
    name: "Website design for Mumbai businesses", provider: publisher, serviceType: "Website design",
    areaServed: { "@type": "City", name: "Mumbai", containedInPlace: { "@type": "Country", name: "India" } },
    offers: offer(services.find(service => service.id === "website")!),
  });
}

export function toolGraph(page: SearchPage, name: string) {
  return pageGraph(page, name, {
    "@type": "WebApplication", name,
    url: siteUrl + page.path, operatingSystem: "Any", applicationCategory: "BusinessApplication",
    description: page.description, publisher,
    offers: { "@type": "Offer", price: 0, priceCurrency: "INR" },
  });
}

export function JsonLd({ graph }: { graph: object[] }) {
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json.replace(/</g, "\\u003c") }} />;
}
