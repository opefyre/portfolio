import { readFile, writeFile } from "node:fs/promises";
import { XMLParser } from "fast-xml-parser";

const xml = await readFile(new URL("../out/sitemap.xml", import.meta.url), "utf8");
const sitemap = new XMLParser().parse(xml);
const paths = [...new Set(sitemap.urlset.url.map(row => {
  const url = new URL(row.loc);
  if (url.origin !== "https://abosh.io") throw new Error("Unexpected sitemap domain");
  return url.pathname;
}))].sort();
await writeFile(new URL("../infra/metrics/paths.json", import.meta.url), JSON.stringify(paths, null, 2) + "\n");
console.log(`Prepared ${paths.length} public paths for aggregate counters.`);
