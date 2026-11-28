import type { Page } from "@playwright/test";

export const SECTION_IDS = [
  "hero",
  "about",
  "skills",
  "projects",
  "services",
  "testimonials",
  "contact",
] as const;

export const VIEWPORTS = [
  { name: "small-phone", width: 320, height: 568 },
  { name: "phone", width: 375, height: 667 },
  { name: "large-phone", width: 414, height: 896 },
  { name: "tablet-portrait", width: 768, height: 1024 },
  { name: "tablet-landscape", width: 1024, height: 768 },
  { name: "laptop", width: 1280, height: 800 },
  { name: "desktop", width: 1440, height: 900 },
  { name: "full-hd", width: 1920, height: 1080 },
  { name: "ultrawide", width: 2560, height: 1440 },
] as const;

/** Scrolls through the page so lazy images load and animations settle. */
export const scrollThroughPage = async (page: Page) => {
  await page.evaluate(async () => {
    const step = window.innerHeight / 2;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 30));
    }
    window.scrollTo(0, 0);
  });
};

export const isMobileWidth = (page: Page) =>
  (page.viewportSize()?.width ?? 1280) < 768;
