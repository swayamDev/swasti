import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { isMobileWidth, scrollThroughPage } from "./helpers";

const WCAG_TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
  "best-practice",
];

const formatViolations = (
  violations: Awaited<ReturnType<AxeBuilder["analyze"]>>["violations"],
) =>
  violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    help: v.help,
    nodes: v.nodes.slice(0, 3).map((n) => n.target.join(" ")),
  }));

test.describe("accessibility (axe)", () => {
  // Full-page axe scans are slow in Firefox and WebKit.
  test.slow();

  test("home page has no WCAG 2.2 AA violations", async ({ page }) => {
    await page.goto("/");
    await scrollThroughPage(page);
    const results = await new AxeBuilder({ page })
      .withTags(WCAG_TAGS)
      .analyze();
    expect(formatViolations(results.violations)).toEqual([]);
  });

  test("open mobile menu has no violations", async ({ page }) => {
    test.skip(!isMobileWidth(page), "mobile only");
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const results = await new AxeBuilder({ page })
      .include("header")
      .withTags(WCAG_TAGS)
      .analyze();
    expect(formatViolations(results.violations)).toEqual([]);
  });

  test("form error state has no violations", async ({ page }) => {
    await page.goto("/#contact");
    await page.getByRole("button", { name: /send message/i }).click();
    await expect(page.locator("#contact").getByRole("alert")).toBeVisible();
    const results = await new AxeBuilder({ page })
      .include("#contact")
      .withTags(WCAG_TAGS)
      .analyze();
    expect(formatViolations(results.violations)).toEqual([]);
  });

  test("every interactive element is reachable and named", async ({ page }) => {
    await page.goto("/");
    const unnamed = await page.evaluate(() =>
      [
        ...document.querySelectorAll(
          "a[href], button, input:not([type=hidden]), textarea",
        ),
      ]
        .filter((el) => !el.closest("[aria-hidden=true]"))
        .filter((el) => {
          const label =
            el.getAttribute("aria-label") ||
            el.textContent?.trim() ||
            (el.id && document.querySelector(`label[for="${el.id}"]`));
          return !label;
        })
        .map((el) => el.outerHTML.slice(0, 80)),
    );
    expect(unnamed).toEqual([]);
  });

  test("respects prefers-reduced-motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const animated = await page.evaluate(
      () =>
        [...document.querySelectorAll("body *")].filter((el) => {
          const s = getComputedStyle(el);
          return (
            s.animationName !== "none" &&
            s.animationIterationCount === "infinite"
          );
        }).length,
    );
    expect(animated).toBe(0);
  });
});
