import { test } from "node:test";
import assert from "node:assert/strict";

// Read the HTML a crawler gets, without running client-side JavaScript.
const port = Number(process.env.PORT ?? 5173);
assert.ok(Number.isInteger(port) && port > 0 && port <= 65535);
const canonical = "https://www.ghostmade.in";
const base = process.env.GHOSTMADE_LIVE === "1" ? canonical : "http://127.0.0.1:" + port;
const expected = [
  "/", "/portfolio", "/website-brief-template", "/website-design-mumbai", "/whatsapp-link-generator", "/services/website-design", "/services/website-dashboard", "/services/custom-software",
  "/website-for-physiotherapists", "/website-for-doctors", "/website-for-dentists", "/website-for-restaurants",
  "/website-for-salons", "/website-for-small-businesses", "/affordable-website-design",
];

async function read(path) {
  const response = await fetch(base + path, { redirect: "manual" });
  assert.equal(response.status, 200, path);
  assert.doesNotMatch(response.headers.get("x-robots-tag") ?? "", /\b(noindex|none)\b/i, path);
  return response.text();
}

function attribute(tag, key) {
  return tag.match(new RegExp('\\s' + key + '="([^"]+)"'))?.[1];
}

test("The sitemap and public text files point to the same canonical pages", async () => {
  const [map, robots, summary, full] = await Promise.all(
    ["/sitemap.xml", "/robots.txt", "/llms.txt", "/llms-full.txt"].map(read)
  );
  const locations = Array.from(map.matchAll(/<loc>([^<]+)<\/loc>/g), m => m[1]);
  const pictures = [...map.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map(m => m[1]);
  assert.ok(pictures.length >= locations.length);
  for (const image of new Set(pictures)) {
    const url = new URL(image);
    assert.equal(url.origin, canonical);
    const response = await fetch(base + url.pathname, { method: "HEAD", redirect: "manual" });
    assert.equal(response.status, 200, image);
    assert.match(response.headers.get("content-type"), /^image\//);
  }
  assert.equal(locations.length, new Set(locations).size);
  assert.deepEqual(locations.sort(), expected.map(path => canonical + path).sort());
  assert.ok(robots.includes("Sitemap: " + canonical + "/sitemap.xml"));
  assert.match(robots, /Disallow: \/api\//);
  for (const url of locations) {
    assert.ok(summary.includes("(" + url + ")"), url);
    assert.ok(full.includes(url), url);
  }
});

test("Each page has a unique title and description, one heading, structured data and a share image", async () => {
  const titles = new Set();
  const descriptions = new Set();
  const images = new Set();
  const pages = new Map();
  for (const path of expected) {
    const html = await read(path);
    const tags = [...html.matchAll(/<(?:link|meta)\s[^>]+>/g)].map(match => match[0]);
    const meta = key => attribute(tags.find(tag => [attribute(tag, "name"), attribute(tag, "property")].includes(key)) ?? "", "content");
    const page = canonical + path;
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = meta("description");
    const image = meta("og:image");
    assert.doesNotMatch(meta("robots") ?? "", /\b(noindex|none)\b/i, path);
    assert.ok(title && !titles.has(title), path + " title");
    assert.ok(description && !descriptions.has(description), path + " description");
    assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, path);
    const canonicals = tags.filter(tag => attribute(tag, "rel") === "canonical");
    assert.deepEqual(canonicals.map(tag => new URL(attribute(tag, "href")).href), [page]);
    assert.equal(new URL(meta("og:url")).href, page);
    assert.equal(meta("og:title"), title);
    assert.ok(image?.startsWith(canonical + "/") && !images.has(image), path + " image");
    assert.equal(meta("twitter:image"), image);
    const response = await fetch(base + new URL(image).pathname, { method: "HEAD", redirect: "manual" });
    assert.equal(response.status, 200, image);
    assert.match(response.headers.get("content-type"), /^image\//);
    const json = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)?.[1];
    assert.ok(json && JSON.parse(json)["@graph"]?.length, path);
    titles.add(title);
    descriptions.add(description);
    images.add(image);
    pages.set(path, html.replace(/<script\b[^>]*>.*?<\/script>/gs, ""));
  }
  for (const path of expected.slice(1)) {
    assert.ok(pages.get("/").includes('href="' + path + '"'), "Missing homepage link to " + path);
  }
  for (const [path, html] of pages) {
    for (const [, href] of html.matchAll(/<a\b[^>]*?href="([^"]+)"/g)) {
      const link = new URL(href, canonical + path);
      if (link.origin !== canonical) continue;
      const target = pages.get(link.pathname);
      assert.ok(target, path + " links to " + href);
      if (link.hash) assert.ok(target.includes('id="' + link.hash.slice(1) + '"'), path + " links to missing " + href);
    }
  }
});

test("Unknown pages are not indexed as landing pages", async () => {
  for (const path of ["/website-for-missing-example", "/services/missing-example"]) {
    const response = await fetch(base + path, { redirect: "manual" });
    assert.equal(response.status, 404, path);
  }
});
