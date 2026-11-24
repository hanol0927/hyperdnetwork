import type { MetadataRoute } from "next";
import { flatNav } from "@/data/navigation";
import { wikiItems } from "@/data/items";
import { contents } from "@/data/contents";
import { site } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ...flatNav.map((n) => n.href),
    ...wikiItems.map((w) => `/items/${w.key}`),
    ...contents.map((c) => `/contents/${c.id}`),
  ];
  return paths.map((p) => ({ url: new URL(p, site.url).toString(), changeFrequency: "weekly", priority: p === "/" ? 1 : 0.7 }));
}
