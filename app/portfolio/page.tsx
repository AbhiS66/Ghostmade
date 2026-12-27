import { portfolio } from "../search";
import { JsonLd, pageMetadata, portfolioGraph } from "../seo";
import { Portfolio } from "./Portfolio";
import "./portfolio.css";

export const metadata = pageMetadata(portfolio);

export default function PortfolioPage() {
  return <>
    <JsonLd graph={portfolioGraph()} />
    <Portfolio />
  </>;
}
