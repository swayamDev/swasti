import { expect, test } from "@playwright/test";

test.describe("contact form", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/#contact");
  });

  test("validates empty and invalid input", async ({ page }) => {
    const submit = page.getByRole("button", { name: /send message/i });
    await submit.click();
    await expect(page.locator("#contact").getByRole("alert")).toHaveText(
      "Please fill in all fields.",
    );

    await page.getByLabel("Name").fill("Ada");
    await page.getByLabel("Email").fill("not-an-email");
    await page.getByLabel("Message").fill("Hello");
    await submit.click();
    await expect(page.locator("#contact").getByRole("alert")).toHaveText(
      "Please enter a valid email address.",
    );
  });

  test("submits to the server action and resets the form", async ({ page }) => {
    await page.getByLabel("Name").fill("Ada");
    await page.getByLabel("Email").fill("ada@example.com");
    await page.getByLabel("Message").fill("Hello there");

    const actionRequest = page.waitForRequest(
      (req) => req.method() === "POST" && !!req.headers()["next-action"],
    );
    await page.getByRole("button", { name: /send message/i }).click();
    await actionRequest;

    await expect(page.locator("#contact").getByRole("status")).toHaveText(
      "Message sent successfully!",
    );
    await expect(page.getByLabel("Name")).toHaveValue("");
    await expect(page.getByLabel("Email")).toHaveValue("");
    await expect(page.getByLabel("Message")).toHaveValue("");
  });

  test("silently drops honeypot submissions", async ({ page }) => {
    await page.getByLabel("Name").fill("Bot");
    await page.getByLabel("Email").fill("bot@example.com");
    await page.getByLabel("Message").fill("Buy now");
    await page
      .locator('input[name="website"]')
      .fill("http://spam.example", { force: true });
    await page.getByRole("button", { name: /send message/i }).click();
    await expect(page.locator("#contact").getByRole("status")).toHaveText(
      "Message sent successfully!",
    );
  });
});

test.describe("contact form without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test.skip(
    ({ browserName, isMobile }) => browserName !== "chromium" || isMobile,
    "progressive enhancement check runs once",
  );

  test("still submits through the server action", async ({ page }) => {
    await page.goto("/#contact");
    await page.getByLabel("Name").fill("Ada");
    await page.getByLabel("Email").fill("ada@example.com");
    await page.getByLabel("Message").fill("No JS here");
    await page.getByRole("button", { name: /send message/i }).click();
    await page.waitForLoadState("load");
    await expect(page.getByText("Message sent successfully!")).toBeVisible();
  });
});

test.describe("projects", () => {
  test("category filters show only matching projects", async ({ page }) => {
    await page.goto("/#projects");
    const filters = page.getByRole("group", {
      name: "Filter projects by category",
    });
    const items = page
      .getByRole("region", { name: "Featured projects" })
      .getByRole("listitem");

    const all = await items.count();
    await filters.getByRole("button", { name: "NLP" }).click();
    await expect(filters.getByRole("button", { name: "NLP" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(await items.count()).toBeLessThan(all);

    await filters.getByRole("button", { name: "All" }).click();
    await expect(items).toHaveCount(all);
  });

  test("carousel arrows and dots move through projects", async ({ page }) => {
    await page.goto("/#projects");
    const region = page.getByRole("region", { name: "Featured projects" });
    const next = region.getByRole("button", { name: "Next projects" });
    const prev = region.getByRole("button", { name: "Previous projects" });
    const dots = region.getByRole("button", { name: /go to projects slide/i });

    await expect(prev).toBeDisabled();
    await expect(dots.first()).toHaveAttribute("aria-current", "true");

    await next.click();
    await expect(dots.nth(1)).toHaveAttribute("aria-current", "true");
    await expect(prev).toBeEnabled();

    const last = dots.last();
    await last.click();
    await expect(last).toHaveAttribute("aria-current", "true");
    await expect(next).toBeDisabled();
  });

  test("first slide is fully visible on every screen size", async ({
    page,
  }) => {
    await page.goto("/#projects");
    const track = page.locator("section#projects [data-carousel-item]").first();
    const box = await track.boundingBox();
    const vw = page.viewportSize()!.width;
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(vw);
  });
});

test.describe("testimonials", () => {
  test("next/previous loop through testimonials", async ({ page }) => {
    await page.goto("/#testimonials");
    const region = page.getByRole("region", { name: "Client testimonials" });
    const dots = region.getByRole("button", {
      name: /go to testimonials slide/i,
    });
    const count = await dots.count();
    expect(count).toBeGreaterThan(1);

    await region.getByRole("button", { name: "Previous testimonials" }).click();
    await expect(dots.nth(count - 1)).toHaveAttribute("aria-current", "true");

    await region.getByRole("button", { name: "Next testimonials" }).click();
    await expect(dots.first()).toHaveAttribute("aria-current", "true");
  });

  test("controls do not overlap the testimonial text", async ({ page }) => {
    await page.goto("/#testimonials");
    const region = page.getByRole("region", { name: "Client testimonials" });
    const quote = await region.locator("blockquote").first().boundingBox();
    const arrow = await region
      .getByRole("button", { name: "Next testimonials" })
      .boundingBox();
    expect(arrow!.y).toBeGreaterThanOrEqual(quote!.y + quote!.height);
  });

  test("keeps the active slide aligned after a resize", async ({ page }) => {
    await page.goto("/#testimonials");
    const region = page.getByRole("region", { name: "Client testimonials" });
    await region
      .getByRole("button", { name: "Go to testimonials slide 3" })
      .click();
    await expect(
      region.getByRole("button", { name: "Go to testimonials slide 3" }),
    ).toHaveAttribute("aria-current", "true");

    const size = page.viewportSize()!;
    await page.setViewportSize({
      width: Math.max(320, Math.round(size.width * 0.7)),
      height: size.height,
    });

    const slide = region.locator("[data-carousel-item]").nth(2);
    await expect(async () => {
      const box = await slide.boundingBox();
      const track = await region.locator(".snap-x").first().boundingBox();
      expect(Math.abs(box!.x - track!.x)).toBeLessThan(4);
    }).toPass();
  });
});
