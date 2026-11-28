import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ABOUT_STATS,
  NAV_LINKS,
  PERSONAL_INFO,
  SITE_CONFIG,
  STATS,
} from "@/utils/constants";

const loadSiteUrl = async () => {
  vi.resetModules();
  return (await import("@/utils/constants")).SITE_URL;
};

describe("SITE_URL", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("uses NEXT_PUBLIC_SITE_URL and strips trailing slashes", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://swasti.dev///");
    expect(await loadSiteUrl()).toBe("https://swasti.dev");
  });

  it("falls back to the Vercel production URL", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", undefined);
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "swasti.vercel.app");
    expect(await loadSiteUrl()).toBe("https://swasti.vercel.app");
  });

  it("falls back to localhost in development", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", undefined);
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", undefined);
    expect(await loadSiteUrl()).toBe("http://localhost:3000");
  });
});

describe("constants", () => {
  it("nav links have unique ids and labels", () => {
    const ids = NAV_LINKS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    NAV_LINKS.forEach((l) => expect(l.label.length).toBeGreaterThan(0));
  });

  it("stats have values and labels", () => {
    [...STATS, ...ABOUT_STATS].forEach((s) => {
      expect(s.value).toBeTruthy();
      expect(s.label).toBeTruthy();
    });
  });

  it("SEO title and description are within recommended lengths", () => {
    expect(SITE_CONFIG.title.length).toBeLessThanOrEqual(60);
    expect(SITE_CONFIG.description.length).toBeGreaterThanOrEqual(50);
    expect(SITE_CONFIG.description.length).toBeLessThanOrEqual(160);
  });

  it("resume points to a PDF in /public", () => {
    expect(PERSONAL_INFO.resume).toMatch(/^\/.+\.pdf$/);
  });
});
