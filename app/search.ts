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
  title: "Website Design in India from ₹999 | Ghostmade",
  description: "Get a custom 1–4 page business website for ₹999. See live Mumbai clinic sites, try a booking dashboard and preview your website free before you pay.",
  image: "/images/share.jpg",
  imageAlt: "Ghostmade website design and development studio",
};

export const portfolio: SearchPage = {
  path: "/portfolio",
  title: "Physiotherapy Website Examples | 3 Mumbai Clinics | Ghostmade",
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

export const mumbai: SearchPage = {
  path: "/website-design-mumbai",
  title: "Website Design in Mumbai for Small Businesses | Ghostmade",
  description: "Compare three Mumbai clinic websites and plan a shop, multi-branch or home service site. Get a private preview of a 1–4 page website for ₹999 before paying.",
  image: "/images/website-design-mumbai.jpg",
  imageAlt: "A Mumbai local train beside Ghostmade’s website design guide",
};

export const whatsapp: SearchPage = {
  path: "/whatsapp-link-generator",
  title: "Free WhatsApp Link & QR Code Generator for India | Ghostmade",
  description: "Turn a +91 mobile number into a WhatsApp chat link with a prefilled message. Copy the wa.me link or download a QR code for your menu, shop or clinic. No signup.",
  image: "/images/whatsapp-link-generator.jpg",
  imageAlt: "Ghostmade’s WhatsApp link maker with a business enquiry and a QR card",
};

export const resources = [mumbai, planner, whatsapp];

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
