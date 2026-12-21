import { useEffect } from "react";
import { SUPPORTED_LANGUAGES } from "../context/I18nContext";

const SITE_URL = "https://www.tamvaktinde.com.tr";

const setMeta = (attr, key, content) => {
  if (!content) return;
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
};

export function useSEO({
  title,
  description,
  path = "/",
  lang = "tr",
  type = "website",
  image = `${SITE_URL}/favicon.svg`,
  keywords = "",
  jsonLd = null,
}) {
  useEffect(() => {
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    const canonicalUrl = `${SITE_URL}${cleanPath}`;

    if (title) {
      document.title = title;
    }

    setMeta("name", "description", description);
    if (keywords) setMeta("name", "keywords", keywords);
    setMeta("name", "robots", "index, follow, max-image-preview:large, max-snippet:-1");

    // Open Graph
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:type", type);
    setMeta("property", "og:url", canonicalUrl);
    setMeta("property", "og:image", image);
    setMeta("property", "og:locale", lang);

    // Twitter Card
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    setMeta("name", "twitter:image", image);

    // Canonical link
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", canonicalUrl);

    // Multilingual hreflang alternate links for Google indexing
    document.querySelectorAll('link[data-seo-hreflang="true"]').forEach((n) => n.remove());
    SUPPORTED_LANGUAGES.forEach((l) => {
      const link = document.createElement("link");
      link.setAttribute("rel", "alternate");
      link.setAttribute("hreflang", l.code);
      link.setAttribute("href", `${canonicalUrl}?lang=${l.code}`);
      link.setAttribute("data-seo-hreflang", "true");
      document.head.appendChild(link);
    });
    const xDefault = document.createElement("link");
    xDefault.setAttribute("rel", "alternate");
    xDefault.setAttribute("hreflang", "x-default");
    xDefault.setAttribute("href", canonicalUrl);
    xDefault.setAttribute("data-seo-hreflang", "true");
    document.head.appendChild(xDefault);

    // Structured JSON-LD for SEO & GEO (AI Search Engines)
    document.querySelectorAll('script[data-seo-jsonld="true"]').forEach((n) => n.remove());
    if (jsonLd) {
      const schemas = Array.isArray(jsonLd) ? jsonLd : [jsonLd];
      schemas.forEach((schema) => {
        const script = document.createElement("script");
        script.type = "application/ld+json";
        script.setAttribute("data-seo-jsonld", "true");
        script.textContent = JSON.stringify(schema);
        document.head.appendChild(script);
      });
    }
  }, [title, description, path, lang, type, image, keywords, jsonLd]);
}
