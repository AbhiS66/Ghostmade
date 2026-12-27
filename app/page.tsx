import { home } from "./search";
import Studio from "./Studio";
import { GuideIndex } from "./guides/GuideIndex";
import { JsonLd, pageMetadata, websiteGraph } from "./seo";
import "./studio/sections.css";
import "./playground/playground.css";
import "./playground/scenes.css";
import "./playground/handoff.css";
import "./playground/lens.css";
import "./studio/press.css";
import "./studio/ram.css";

export const metadata = pageMetadata(home);

export default function Home() {
  return <>
    <JsonLd graph={websiteGraph()} />
    <Studio><GuideIndex /></Studio>
  </>;
}
