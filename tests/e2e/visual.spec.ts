import { expect, test } from "@playwright/test";
import { scrollThroughPage, VIEWPORTS } from "./helpers";

// Visual regression snapshots. Run with `npm run test:visual`; refresh with
// `npm run test:visual -- --update-snapshots`. Snapshots are OS-specific, so
// generate them on the same platform that compares them (CI uses Linux).
test.describe("visual regression @visual", () => {
  test.skip(
    ({ browserName, isMobile }) => browserName !== "chromium" || isMobile,
    "snapshots are taken with desktop Chromium",
  );

  for (const vp of VIEWPORTS) {
    test(`home page at ${vp.name} @visual`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/");
      await scrollThroughPage(page);
      await page.waitForLoadState("networkidle");
      await expect(page).toHaveScreenshot(`home-${vp.name}.png`, {
        fullPage: true,
      });
    });
  }
});
