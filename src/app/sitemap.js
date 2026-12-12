// sitemap.js — helps Google find every page (Next.js serves /sitemap.xml).
import { SITE } from "../lib/config.js";
import { PDF_TOOLS } from "../components/pdf/pdfToolsMeta.js";

export default function sitemap() {
  const main = ["", "/cover", "/cv", "/cgpa", "/templates", "/tools"];
  const routes = [...main, ...PDF_TOOLS.map((t) => t.href)];
  return routes.map((route) => ({
    url: `${SITE.url}${route}`,
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : route.startsWith("/tools/") ? 0.6 : 0.8,
  }));
}
