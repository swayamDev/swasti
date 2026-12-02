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

  test("validates on the server, submits from the browser and resets the form", async ({
    page,
  }, testInfo) => {
    // Workers share a loopback address. Give each worker a separate limiter bucket.
    await page.setExtraHTTPHeaders({
      "x-forwarded-for": `192.0.2.${(testInfo.workerIndex % 254) + 1}`,
    });
    const endpoint = "https://api.web3forms.com/submit";
    await page.route(endpoint, (route) =>
      route.fulfill({
        json: { success: true },
        headers: {
          "access-control-allow-origin": "*",
          "access-control-allow-methods": "POST",
          "access-control-allow-headers": "content-type, x-forwarded-for",
        },
      }),
    );
    await page.getByLabel("Name").fill("Ada");
    await page.getByLabel("Email").fill("ada@example.com");
    await page.getByLabel("Message").fill("Hello there");

    const actionRequest = page.waitForRequest(
      (req) => req.method() === "POST" && !!req.headers()["next-action"],
    );
    const providerRequest = page.waitForRequest(
      (req) => req.url() === endpoint && req.method() === "POST",
    );
    await page.getByRole("button", { name: /send message/i }).click();
    await actionRequest;
    expect((await providerRequest).postDataJSON()).toMatchObject({
      access_key: "playwright-test-form",
      name: "Ada",
      email: "ada@example.com",
      replyto: "ada@example.com",
      message: "Hello there",
    });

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
    "direct email fallback check runs once",
  );

  test("offers a direct email fallback", async ({ page }) => {
    await page.goto("/#contact");
    const email = page.locator('#contact a[href^="mailto:"]');
    await expect(email).toBeVisible();
    await expect(email).toHaveAccessibleName(/@/);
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
