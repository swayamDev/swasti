import { describe, expect, it } from "vitest";
import {
  isValidEmail,
  validateContactForm,
  type ContactFormData,
} from "@/utils/validation";

const valid: ContactFormData = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  message: "Hello!",
};

describe("isValidEmail", () => {
  it.each(["a@b.co", "first.last@sub.domain.org", "  padded@mail.com  "])(
    "accepts %s",
    (email) => expect(isValidEmail(email)).toBe(true),
  );

  it.each(["", "plain", "no-at.com", "a@b", "a @b.com", "a@b .com", "@b.com"])(
    "rejects %j",
    (email) => expect(isValidEmail(email)).toBe(false),
  );
});

describe("validateContactForm", () => {
  it("returns null for a valid form", () => {
    expect(validateContactForm(valid)).toBeNull();
  });

  it.each(["name", "email", "message"] as const)("requires %s", (field) => {
    expect(validateContactForm({ ...valid, [field]: "" })).toBe(
      "Please fill in all fields.",
    );
  });

  it("treats whitespace-only fields as empty", () => {
    expect(validateContactForm({ ...valid, name: "   " })).toBe(
      "Please fill in all fields.",
    );
  });

  it("rejects an invalid email", () => {
    expect(validateContactForm({ ...valid, email: "nope" })).toBe(
      "Please enter a valid email address.",
    );
  });
});
