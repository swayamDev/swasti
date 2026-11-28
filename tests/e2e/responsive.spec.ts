import { expect, test } from "@playwright/test";
import { scrollThroughPage, VIEWPORTS } from "./helpers";

// Layout checks are browser-independent; run them once per viewport.
test.describe("responsive layout", () => {
  test.skip(
    ({ browserName, isMobile }) => browserName !== "chromium" || isMobile,
    "viewport matrix runs on desktop Chromium",
  );

  for (const vp of VIEWPORTS) {
    test.describe(`${vp.name} (${vp.width}x${vp.height})`, () => {
      test.use({ viewport: { width: vp.width, height: vp.height } });

      test.beforeEach(async ({ page }) => {
        await page.goto("/");
        await scrollThroughPage(page);
      });

      test("has no horizontal overflow", async ({ page }) => {
        const overflow = await page.evaluate(() => {
          const width = document.documentElement.clientWidth;
          const offenders: string[] = [];
          const isClipped = (el: Element) => {
            for (let p = el.parentElement; p; p = p.parentElement) {
              if (p === document.body || p === document.documentElement) break;
              const style = getComputedStyle(p);
              if (style.overflowX !== "visible") {
                const r = p.getBoundingClientRect();
                if (r.left >= -1 && r.right <= width + 1) return true;
              }
            }
            return false;
          };
          document.querySelectorAll("body *").forEach((el) => {
            const r = el.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) return;
            if (getComputedStyle(el).position === "absolute") return;
            if ((r.right > width + 1 || r.left < -1) && !isClipped(el)) {
              offenders.push(
                `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)}`,
              );
            }
          });
          return {
            scrollWidth: document.documentElement.scrollWidth,
            width,
            offenders: offenders.slice(0, 10),
          };
        });
        expect(overflow.offenders).toEqual([]);
        expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.width);
      });

      test("header fits on one row", async ({ page }) => {
        const header = page.getByRole("banner");
        const box = await header.boundingBox();
        expect(box!.height).toBeLessThanOrEqual(90);
        const mobile = vp.width < 768;
        await expect(
          page.getByRole("button", { name: "Open menu" }),
        ).toBeVisible({
          visible: mobile,
        });
        await expect(
          page.getByRole("navigation", { name: "Main navigation" }),
        ).toBeVisible({ visible: !mobile });
      });

      test("h1 is fully visible above the fold", async ({ page }) => {
        const h1 = page.getByRole("heading", { level: 1 });
        await expect(h1).toBeInViewport({ ratio: 1 });
      });

      test("text is never smaller than 12px", async ({ page }) => {
        const tooSmall = await page.evaluate(() =>
          [...document.querySelectorAll("body *")]
            .filter((el) => {
              const hasText = [...el.childNodes].some(
                (n) => n.nodeType === 3 && n.textContent!.trim(),
              );
              if (!hasText) return false;
              const r = el.getBoundingClientRect();
              if (!r.width || !r.height) return false;
              return parseFloat(getComputedStyle(el).fontSize) < 12;
            })
            .map((el) => el.textContent!.trim().slice(0, 40)),
        );
        expect(tooSmall).toEqual([]);
      });

      test("interactive targets are at least 24x24px", async ({ page }) => {
        const small = await page.evaluate(() =>
          [...document.querySelectorAll("a, button, input, textarea")]
            .filter((el) => {
              const r = el.getBoundingClientRect();
              if (!r.width || !r.height) return false;
              // Links inside running text are exempt (WCAG 2.5.8).
              if (el.tagName === "A" && el.closest("p")) return false;
              if (el.classList.contains("sr-only")) return false;
              if (el.closest("[aria-hidden=true]")) return false;
              return r.width < 24 || r.height < 24;
            })
            .map((el) => {
              const r = el.getBoundingClientRect();
              const name =
                el.getAttribute("aria-label") ?? el.textContent!.trim();
              return `${name.slice(0, 30)} ${Math.round(r.width)}x${Math.round(r.height)}`;
            }),
        );
        expect(small).toEqual([]);
      });

      test("all images load", async ({ page }) => {
        const broken = await page.evaluate(() =>
          [...document.images]
            .filter((img) => img.complete && img.naturalWidth === 0)
            .map((img) => img.currentSrc || img.src),
        );
        expect(broken).toEqual([]);
      });
    });
  }
});
