import { expect, test } from "@playwright/test";
import { isMobileWidth, SECTION_IDS } from "./helpers";

test.describe("page load", () => {
  test("loads with the right title and no console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("pageerror", (err) => errors.push(err.message));

    const response = await page.goto("/");
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(/Swasti/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.waitForLoadState("networkidle");
    expect(errors).toEqual([]);
  });

  test("renders every section", async ({ page }) => {
    await page.goto("/");
    for (const id of SECTION_IDS) {
      await expect(page.locator(`section#${id}`)).toHaveCount(1);
    }
  });

  test("content is visible without JavaScript", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Get in Touch" }),
    ).toBeVisible();
    await context.close();
  });

  test("shows a branded 404 page for unknown routes", async ({ page }) => {
    const response = await page.goto("/does-not-exist");
    expect(response?.status()).toBe(404);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(1);
    await expect(page).toHaveTitle(/Page not found/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Page not found" }),
    ).toBeVisible();
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute(
      "content",
      /noindex/,
    );
    await page.getByRole("link", { name: "Back to home" }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("section#hero")).toBeVisible();
  });
});

test.describe("navigation", () => {
  test("desktop nav links scroll to their sections", async ({ page }) => {
    test.skip(isMobileWidth(page), "desktop navigation only");
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main navigation" });
    for (const label of [
      "About",
      "Skills",
      "Projects",
      "Services",
      "Contact",
    ]) {
      await nav.getByRole("link", { name: label }).click();
      const id = label.toLowerCase();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(page.locator(`section#${id}`)).toBeInViewport();
    }
  });

  test("section headings are not hidden behind the fixed header", async ({
    page,
  }) => {
    await page.goto("/#projects");
    const header = await page.getByRole("banner").boundingBox();
    const heading = await page
      .getByRole("heading", { name: "Featured Projects" })
      .boundingBox();
    expect(heading!.y).toBeGreaterThanOrEqual(header!.y + header!.height - 1);
  });

  test("mobile menu opens, navigates and closes", async ({ page }) => {
    test.skip(!isMobileWidth(page), "mobile navigation only");
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Open menu" });
    await expect(toggle).toBeVisible();
    await toggle.click();

    const menu = page.getByRole("navigation", { name: "Mobile navigation" });
    await expect(menu).toBeVisible();
    await menu.getByRole("link", { name: "Services" }).click();
    await expect(menu).toBeHidden();
    await expect(page.locator("section#services")).toBeInViewport();
  });

  test("mobile menu closes with Escape", async ({ page }) => {
    test.skip(!isMobileWidth(page), "mobile navigation only");
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.keyboard.press("Escape");
    await expect(
      page.getByRole("navigation", { name: "Mobile navigation" }),
    ).toBeHidden();
  });

  test("skip link moves focus target to main content", async ({
    page,
    browserName,
  }) => {
    test.skip(
      browserName === "webkit",
      "WebKit does not tab to links by default",
    );
    test.skip(isMobileWidth(page), "keyboard test");
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
    await skip.press("Enter");
    await expect(page).toHaveURL(/#main-content$/);
  });

  test("hero CTA goes to the contact section", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Get in Touch" }).click();
    await expect(page.locator("section#contact")).toBeInViewport();
  });

  test("resume link points to a downloadable PDF", async ({
    page,
    request,
  }) => {
    await page.goto("/");
    const href = await page
      .getByRole("link", { name: /download resume/i })
      .getAttribute("href");
    const res = await request.get(href!);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("application/pdf");
  });
});
