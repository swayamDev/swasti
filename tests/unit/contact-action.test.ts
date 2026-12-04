import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let requestHeaders = new Headers({ "x-forwarded-for": "203.0.113.7" });

vi.mock("next/headers", () => ({
  headers: async () => requestHeaders,
}));

import { sendContactMessage } from "@/app/actions/contact";
import { contactLimiter } from "@/utils/contact-limiter";
import { createRateLimiter } from "@/utils/rate-limit";
import { PERSONAL_INFO } from "@/utils/constants";

const form = (values: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(values)) fd.set(k, v);
  return fd;
};

const valid = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  message: "Let's build something.",
};

const idle = { status: "idle" as const, message: "" };

describe("sendContactMessage", () => {
  beforeEach(() => {
    contactLimiter.reset();
    requestHeaders = new Headers({ "x-forwarded-for": "203.0.113.7" });
    vi.stubEnv("WEB3FORMS_ACCESS_KEY", "test-form-key");
    vi.stubEnv("CONTACT_DRY_RUN", "");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("returns the public form key and sanitized fields to the browser", async () => {
    const result = await sendContactMessage(
      idle,
      form({
        name: " Ada\r\nLovelace ",
        email: " ada@example.com ",
        message: " <b>Hello</b>\r\nWorld ",
      }),
    );
    expect(result).toEqual({
      status: "ready",
      accessKey: "test-form-key",
      fields: {
        name: "Ada Lovelace",
        email: "ada@example.com",
        message: "&lt;b&gt;Hello&lt;/b&gt;\nWorld",
      },
    });
  });

  it("rejects invalid input and echoes the fields back", async () => {
    const result = await sendContactMessage(
      idle,
      form({ ...valid, email: "nope" }),
    );
    expect(result).toEqual({
      status: "error",
      message: "Please enter a valid email address.",
      fields: { ...valid, email: "nope" },
    });
  });

  it("rejects over-long messages", async () => {
    const result = await sendContactMessage(
      idle,
      form({ ...valid, message: "x".repeat(5001) }),
    );
    expect(result).toMatchObject({
      status: "error",
      message: expect.stringMatching(/5000 characters/),
    });
  });

  it("rejects email header punctuation and uploaded values", async () => {
    const unsafe = form({ ...valid, email: "<ada@example.com>" });
    expect(await sendContactMessage(idle, unsafe)).toMatchObject({
      status: "error",
      message: "Please enter a valid email address.",
    });

    const upload = form(valid);
    upload.set("message", new File(["hello"], "message.txt"));
    expect(await sendContactMessage(idle, upload)).toMatchObject({
      status: "error",
      message: "Please fill in all fields.",
    });
  });

  it("silently accepts honeypot submissions without sending", async () => {
    const result = await sendContactMessage(
      idle,
      form({ ...valid, website: "http://spam.example" }),
    );
    expect(result.status).toBe("success");
  });

  it("rate limits repeated messages from the same IP", async () => {
    for (let i = 0; i < 5; i++) {
      expect((await sendContactMessage(idle, form(valid))).status).toBe(
        "ready",
      );
    }
    const blocked = await sendContactMessage(idle, form(valid));
    expect(blocked).toMatchObject({
      status: "error",
      message: expect.stringMatching(/too many messages/i),
    });

    requestHeaders = new Headers({ "x-forwarded-for": "198.51.100.1" });
    expect((await sendContactMessage(idle, form(valid))).status).toBe("ready");
  });

  it("does not send or rate limit in dry-run mode", async () => {
    vi.stubEnv("CONTACT_DRY_RUN", "1");
    for (let i = 0; i < 8; i++) {
      expect((await sendContactMessage(idle, form(valid))).status).toBe(
        "success",
      );
    }
  });

  it("returns a helpful error when Web3Forms is not configured", async () => {
    vi.stubEnv("WEB3FORMS_ACCESS_KEY", undefined);
    const result = await sendContactMessage(idle, form(valid));
    expect(result).toMatchObject({
      status: "error",
      message: expect.stringContaining(PERSONAL_INFO.email),
      fields: valid,
    });
  });
});

describe("createRateLimiter", () => {
  it("allows up to the limit per window, then resets", () => {
    const limiter = createRateLimiter({ limit: 2, windowMs: 1000 });
    expect(limiter.check("a", 0)).toBe(true);
    expect(limiter.check("a", 10)).toBe(true);
    expect(limiter.check("a", 20)).toBe(false);
    expect(limiter.check("b", 20)).toBe(true);
    expect(limiter.check("a", 1001)).toBe(true);
  });
});
