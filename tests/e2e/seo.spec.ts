import { expect, test } from "@playwright/test";

// SEO output is identical across browsers; check it once.
test.describe("SEO", () => {
  test.skip(
    ({ browserName, isMobile }) => browserName !== "chromium" || isMobile,
    "runs once on desktop Chromium",
  );

  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("has a descriptive title and meta description", async ({ page }) => {
    const title = await page.title();
    expect(title.length).toBeGreaterThan(10);
    expect(title.length).toBeLessThanOrEqual(60);

    const description = await page
      .locator('meta[name="description"]')
      .getAttribute("content");
    expect(description!.length).toBeGreaterThanOrEqual(50);
    expect(description!.length).toBeLessThanOrEqual(160);
  });

  test("declares language, viewport, theme color and canonical", async ({
    page,
  }) => {
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator('meta[name="viewport"]')).toHaveAttribute(
      "content",
      /width=device-width/,
    );
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
      "content",
      "#000000",
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /^https?:\/\/.+\/?$/,
    );
    await expect(
      page.locator('meta[name="robots"][content*="noindex"]'),
    ).toHaveCount(0);
    await expect(page.locator('meta[name="googlebot"]')).toHaveAttribute(
      "content",
      /max-image-preview:large/,
    );
  });

  test("has Open Graph and Twitter tags with a reachable image", async ({
    page,
    request,
  }) => {
    for (const prop of ["og:title", "og:description", "og:url", "og:type"]) {
      await expect(page.locator(`meta[property="${prop}"]`)).toHaveAttribute(
        "content",
        /.+/,
      );
    }
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary_large_image",
    );

    const ogImage = await page
      .locator('meta[property="og:image"]')
      .getAttribute("content");
    expect(ogImage).toBeTruthy();
    const res = await request.get(new URL(ogImage!).pathname);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("image/png");
    await expect(
      page.locator('meta[property="og:image:width"]'),
    ).toHaveAttribute("content", "1200");
  });

  test("every linked icon and the manifest resolve", async ({
    page,
    request,
  }) => {
    const hrefs = await page
      .locator(
        'link[rel~="icon"], link[rel="apple-touch-icon"], link[rel="manifest"]',
      )
      .evaluateAll((links) => links.map((l) => (l as HTMLLinkElement).href));
    expect(hrefs.length).toBeGreaterThanOrEqual(4);
    for (const href of hrefs) {
      const res = await request.get(
        new URL(href).pathname + new URL(href).search,
      );
      expect(res.status(), href).toBe(200);
    }
  });

  test("web manifest is valid", async ({ request }) => {
    const res = await request.get("/manifest.webmanifest");
    expect(res.status()).toBe(200);
    const manifest = await res.json();
    expect(manifest.name).toBeTruthy();
    expect(manifest.short_name).toBeTruthy();
    expect(manifest.start_url).toBe("/");
    expect(manifest.display).toBe("standalone");
    for (const icon of manifest.icons) {
      expect((await request.get(icon.src)).status(), icon.src).toBe(200);
    }
  });

  test("robots.txt allows crawling and points to the sitemap", async ({
    request,
  }) => {
    const res = await request.get("/robots.txt");
    expect(res.status()).toBe(200);
    const body = await res.text();
    expect(body).toMatch(/User-Agent: \*/i);
    expect(body).toMatch(/Allow: \//);
    expect(body).toMatch(/Sitemap: https?:\/\/.+\/sitemap\.xml/);
  });

  test("sitemap.xml is valid XML listing the home page", async ({
    request,
  }) => {
    const res = await request.get("/sitemap.xml");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("xml");
    const body = await res.text();
    expect(body).toContain("<urlset");
    expect(body).toMatch(/<loc>https?:\/\/[^<]+<\/loc>/);
  });

  test("has valid JSON-LD structured data", async ({ page }) => {
    const raw = await page
      .locator('script[type="application/ld+json"]')
      .textContent();
    const data = JSON.parse(raw!);
    expect(data["@context"]).toBe("https://schema.org");
    const types = data["@graph"].map((n: { "@type": string }) => n["@type"]);
    expect(types).toEqual(expect.arrayContaining(["WebSite", "Person"]));
  });

  test("has one h1 and every image has alt text", async ({ page }) => {
    await expect(page.locator("h1")).toHaveCount(1);
    const missingAlt = await page
      .locator("img:not([alt]), img[alt='']")
      .count();
    expect(missingAlt).toBe(0);
  });

  test("in-page links all point to existing sections", async ({ page }) => {
    const broken = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')]
        .map((a) => a.getAttribute("href")!.slice(1))
        .filter((id) => id && !document.getElementById(id)),
    );
    expect(broken).toEqual([]);
  });

  test("external links open safely", async ({ page }) => {
    const unsafe = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLAnchorElement>('a[target="_blank"]')]
        .filter((a) => !/noopener/.test(a.rel))
        .map((a) => a.href),
    );
    expect(unsafe).toEqual([]);
  });

  test("sends security headers", async ({ request }) => {
    const res = await request.get("/");
    const headers = res.headers();
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["x-powered-by"]).toBeUndefined();
    expect(headers["x-frame-options"]).toBe("DENY");
    const csp = headers["content-security-policy"];
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("form-action 'self'");
    expect(csp).not.toContain("unsafe-eval");
  });

  test("the page works under its CSP (no violations)", async ({ page }) => {
    const violations: string[] = [];
    page.on("console", (msg) => {
      if (/Content Security Policy|Refused to/i.test(msg.text())) {
        violations.push(msg.text());
      }
    });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.locator("#contact").scrollIntoViewIfNeeded();
    expect(violations).toEqual([]);
  });
});
