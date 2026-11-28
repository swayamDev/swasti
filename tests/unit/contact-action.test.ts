import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const send = vi.fn();
let requestHeaders = new Headers({ "x-forwarded-for": "203.0.113.7" });

vi.mock("resend", () => ({
  Resend: vi.fn(function () {
    return { emails: { send } };
  }),
}));

vi.mock("next/headers", () => ({
  headers: async () => requestHeaders,
}));

import { Resend } from "resend";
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
    send.mockReset().mockResolvedValue({ data: { id: "1" }, error: null });
    vi.mocked(Resend).mockClear();
    requestHeaders = new Headers({ "x-forwarded-for": "203.0.113.7" });
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("CONTACT_DRY_RUN", "");
    vi.stubEnv("CONTACT_TO_EMAIL", "");
    vi.stubEnv("CONTACT_FROM_EMAIL", "");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("sends the message through Resend with reply-to set", async () => {
    vi.stubEnv("CONTACT_TO_EMAIL", "me@swasti.dev");
    vi.stubEnv("CONTACT_FROM_EMAIL", "Portfolio <hi@swasti.dev>");
    const result = await sendContactMessage(idle, form(valid));

    expect(result).toEqual({
      status: "success",
      message: "Message sent successfully!",
    });
    expect(Resend).toHaveBeenCalledWith("re_test");
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({
        from: "Portfolio <hi@swasti.dev>",
        to: "me@swasti.dev",
        replyTo: "ada@example.com",
        subject: "New portfolio message from Ada Lovelace",
        text: expect.stringContaining("Let's build something."),
      }),
    );
  });

  it("defaults the recipient and sender", async () => {
    vi.stubEnv("CONTACT_TO_EMAIL", undefined);
    vi.stubEnv("CONTACT_FROM_EMAIL", undefined);
    await sendContactMessage(idle, form(valid));
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: PERSONAL_INFO.email,
        from: "Portfolio <onboarding@resend.dev>",
      }),
    );
  });

  it("escapes HTML and strips newlines from the subject", async () => {
    await sendContactMessage(
      idle,
      form({
        ...valid,
        name: "Eve\r\nBcc: x@y.z",
        message: "<script>alert(1)</script>",
      }),
    );
    const payload = send.mock.calls[0][0];
    expect(payload.subject).toBe("New portfolio message from Eve Bcc: x@y.z");
    expect(payload.html).not.toContain("<script>");
    expect(payload.html).toContain("&lt;script&gt;");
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
    expect(send).not.toHaveBeenCalled();
  });

  it("rejects over-long messages", async () => {
    const result = await sendContactMessage(
      idle,
      form({ ...valid, message: "x".repeat(5001) }),
    );
    expect(result.status).toBe("error");
    expect(result.message).toMatch(/5000 characters/);
    expect(send).not.toHaveBeenCalled();
  });

  it("silently accepts honeypot submissions without sending", async () => {
    const result = await sendContactMessage(
      idle,
      form({ ...valid, website: "http://spam.example" }),
    );
    expect(result.status).toBe("success");
    expect(send).not.toHaveBeenCalled();
  });

  it("rate limits repeated messages from the same IP", async () => {
    for (let i = 0; i < 5; i++) {
      expect((await sendContactMessage(idle, form(valid))).status).toBe(
        "success",
      );
    }
    const blocked = await sendContactMessage(idle, form(valid));
    expect(blocked.status).toBe("error");
    expect(blocked.message).toMatch(/too many messages/i);
    expect(send).toHaveBeenCalledTimes(5);

    requestHeaders = new Headers({ "x-forwarded-for": "198.51.100.1" });
    expect((await sendContactMessage(idle, form(valid))).status).toBe(
      "success",
    );
  });

  it("does not send or rate limit in dry-run mode", async () => {
    vi.stubEnv("CONTACT_DRY_RUN", "1");
    for (let i = 0; i < 8; i++) {
      expect((await sendContactMessage(idle, form(valid))).status).toBe(
        "success",
      );
    }
    expect(send).not.toHaveBeenCalled();
  });

  it("returns a helpful error when Resend is not configured", async () => {
    vi.stubEnv("RESEND_API_KEY", undefined);
    const result = await sendContactMessage(idle, form(valid));
    expect(result.status).toBe("error");
    expect(result.message).toContain(PERSONAL_INFO.email);
    expect(result.fields).toEqual(valid);
  });

  it("handles Resend API errors", async () => {
    send.mockResolvedValue({ data: null, error: { message: "bad" } });
    const result = await sendContactMessage(idle, form(valid));
    expect(result).toMatchObject({ status: "error", fields: valid });
  });

  it("handles network failures", async () => {
    send.mockRejectedValue(new Error("offline"));
    const result = await sendContactMessage(idle, form(valid));
    expect(result).toMatchObject({ status: "error", fields: valid });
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
