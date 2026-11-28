import type { MetadataRoute } from "next";
import { projects } from "@/data";
import { SITE_URL } from "@/utils/constants";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
      images: [
        `${SITE_URL}/hero.webp`,
        ...projects.map((project) => `${SITE_URL}${project.image}`),
      ],
    },
  ];
}
