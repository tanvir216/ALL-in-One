// robots.js — allows search engines to index the whole site (/robots.txt).
import { SITE } from "../lib/config.js";

export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
