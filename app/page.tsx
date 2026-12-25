import Studio from "./Studio";
import { JsonLd, pageMetadata, websiteGraph } from "./seo";

export const metadata = pageMetadata(
  "/",
  "Website Design for ₹999 & Custom Software | Ghostmade",
  "Get a custom 1–4 page website for ₹999. Preview it free and pay only if you like it. Explore Ghostmade’s ₹4,999 dashboards and custom software services.",
);

export default function Home() {
  return <>
    <JsonLd graph={websiteGraph()} />
    <Studio />
  </>;
}
