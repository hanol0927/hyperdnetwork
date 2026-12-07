import type { MetadataRoute } from "next";
import { flatNav } from "@/data/navigation";
import { getData } from "@/lib/store/server";
import { site } from "@/data/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { items: wikiItems, contents } = await getData();
  const paths = [
    ...flatNav.map((n) => n.href),
    ...wikiItems.map((w) => `/items/${w.key}`),
    ...contents.map((c) => `/contents/${c.id}`),
  ];
  return paths.map((p) => ({ url: new URL(p, site.url).toString(), changeFrequency: "weekly", priority: p === "/" ? 1 : 0.7 }));
}
