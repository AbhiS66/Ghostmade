import type { Guide } from "./guides/content";
import type { GuideId } from "./guides/directory";
import type { Service } from "./services/content";

export type SearchPage = {
  path: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
};

export const home: SearchPage = {
  path: "/",
  title: "Website Design from ₹999 & Custom Software | Ghostmade",
  description: "Get a custom 1–4 page website for ₹999. Preview it free and pay only if you approve. Explore Ghostmade’s ₹4,999 dashboards and custom software services in India.",
  image: "/images/share.jpg",
  imageAlt: "Ghostmade website design and development studio",
};

export const portfolio: SearchPage = {
  path: "/portfolio",
  title: "Web Design Portfolio | Three Mumbai Clinics | Ghostmade",
  description: "Compare desktop and mobile websites for My Rehab Physio, PhysioNOW and Adapt Physiotherapy. See how each clinic handles locations, home visits and enquiries.",
  image: "/images/portfolio.jpg",
  imageAlt: "A Ghostmade portfolio preview on a vintage desktop monitor",
};

export const planner: SearchPage = {
  path: "/website-brief-template",
  title: "Free Website Brief Template & Project Planner | Ghostmade",
  description: "Make a website design brief with a sample business, a page list, features and a launch checklist. Print or download an editable copy for any designer. No sign-up.",
  image: "/images/website-brief.jpg",
  imageAlt: "An example website project brief beside the Ghostmade planning worksheet",
};

const guideImages: Record<GuideId, string> = {
  physio: "A runner in motion above a clinic and home visit selector",
  doctors: "A heart-shaped stethoscope and an interactive clinic timetable",
  dentists: "A tooth wearing sunglasses above a sample dental visit menu",
  salons: "A hairstyling lookbook with prices and appointment lengths",
  restaurants: "A checkerboard trattoria menu with a Margherita pizza",
  business: "A miniature neighbourhood florist with visit, delivery and event options",
  budget: "The website price calculator printing a ₹999 build estimate",
};

export function guidePage(guide: Guide): SearchPage {
  return {
    path: guide.path,
    title: guide.title + " | Ghostmade",
    description: guide.description,
    image: "/guides/" + guide.id + ".jpg",
    imageAlt: guideImages[guide.id],
  };
}

export function servicePage(service: Service): SearchPage {
  return {
    path: service.path,
    title: service.title + " | Ghostmade",
    description: service.description,
    image: "/images/" + service.slug + ".jpg",
    imageAlt: service.heading + " · " + service.demoLabel,
  };
}
