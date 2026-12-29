// sitemap.js — helps Google find every page (Next.js serves /sitemap.xml).
import { SITE } from "../lib/config.js";

export default function sitemap() {
  const routes = ["", "/cover", "/cv", "/cgpa", "/templates", "/application-letter", "/reference-generator", "/lab-report", "/attendance-calculator", "/grade-calculator", "/class-routine", "/group-cover"];
  return routes.map((route) => ({
    url: `${SITE.url}${route}`,
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.8,
  }));
}
