import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { metadata, viewport } from "@/app/layout";
import manifest from "@/app/manifest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { alt, contentType, size } from "@/app/opengraph-image";
import JsonLd, { buildJsonLd, serializeJsonLd } from "@/components/seo/JsonLd";
import { projects } from "@/data";
import { SITE_CONFIG, SITE_URL, SOCIAL_LINKS } from "@/utils/constants";

vi.mock("next/font/google", () => ({
  Libre_Franklin: () => ({ variable: "font-sans-var" }),
  Libre_Caslon_Display: () => ({ variable: "font-serif-var" }),
}));

describe("root metadata", () => {
  it("sets title, description and metadataBase", () => {
    expect(metadata.metadataBase?.toString()).toBe(`${SITE_URL}/`);
    expect(metadata.title).toMatchObject({ default: SITE_CONFIG.title });
    expect(metadata.description).toBe(SITE_CONFIG.description);
  });

  it("sets a canonical URL", () => {
    expect(metadata.alternates?.canonical).toBe("/");
  });

  it("sets Open Graph and Twitter cards", () => {
    expect(metadata.openGraph).toMatchObject({
      type: "website",
      title: SITE_CONFIG.title,
      description: SITE_CONFIG.description,
    });
    expect(metadata.twitter).toMatchObject({ card: "summary_large_image" });
  });

  it("allows indexing", () => {
    const robots = metadata.robots as Record<string, unknown>;
    expect(robots.index).not.toBe(false);
    expect(robots.googleBot).toMatchObject({ index: true, follow: true });
  });

  it("does not point at icon or manifest files that do not exist", () => {
    // Icons and the manifest come from app/ file conventions instead.
    expect(metadata.icons).toBeUndefined();
    expect(metadata.manifest).toBeUndefined();
  });

  it("exports a dark theme viewport", () => {
    expect(viewport.themeColor).toBe(SITE_CONFIG.themeColor);
    expect(viewport.colorScheme).toBe("dark");
  });
});

describe("manifest", () => {
  const m = manifest();

  it("uses the dark theme colors", () => {
    expect(m.theme_color).toBe(SITE_CONFIG.themeColor);
    expect(m.background_color).toBe(SITE_CONFIG.themeColor);
    expect(m.start_url).toBe("/");
    expect(m.display).toBe("standalone");
  });

  it("provides 192 and 512 icons for both any and maskable", () => {
    const icons = m.icons ?? [];
    for (const purpose of ["any", "maskable"]) {
      for (const sizes of ["192x192", "512x512"]) {
        expect(
          icons.some((i) => i.purpose === purpose && i.sizes === sizes),
        ).toBe(true);
      }
    }
  });
});

describe("robots.txt", () => {
  it("allows all crawlers and links the sitemap", () => {
    const r = robots();
    expect(r.rules).toMatchObject({ userAgent: "*", allow: "/" });
    expect(r.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });
});

describe("sitemap.xml", () => {
  it("lists the home page with its images", () => {
    const entries = sitemap();
    expect(entries).toHaveLength(1);
    const [home] = entries;
    expect(home.url).toBe(SITE_URL);
    expect(home.priority).toBe(1);
    expect(home.images).toContain(`${SITE_URL}/hero.webp`);
    expect(home.images).toHaveLength(projects.length + 1);
  });
});

describe("Open Graph image", () => {
  it("uses the recommended 1200x630 PNG", () => {
    expect(size).toEqual({ width: 1200, height: 630 });
    expect(contentType).toBe("image/png");
    expect(alt).toBe(SITE_CONFIG.title);
  });
});

describe("JSON-LD", () => {
  it("describes the website and the person", () => {
    const graph = buildJsonLd()["@graph"];
    expect(graph.map((n) => n["@type"])).toEqual(["WebSite", "Person"]);
    const person = graph[1] as Record<string, unknown>;
    expect(person.sameAs).toEqual(Object.values(SOCIAL_LINKS));
    expect(person.url).toBe(SITE_URL);
  });

  it("escapes < to prevent script injection", () => {
    expect(serializeJsonLd({ x: "</script><script>" })).not.toContain("<");
  });

  it("renders a parseable ld+json script", () => {
    const { container } = render(<JsonLd />);
    const script = container.querySelector(
      'script[type="application/ld+json"]',
    );
    expect(script).not.toBeNull();
    expect(() => JSON.parse(script!.innerHTML)).not.toThrow();
  });
});
