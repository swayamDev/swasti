"use server";

import { headers } from "next/headers";
import { Resend } from "resend";
import { PERSONAL_INFO } from "@/utils/constants";
import { contactLimiter } from "@/utils/contact-limiter";
import { validateContactForm, type ContactFormData } from "@/utils/validation";

export type ContactFormState = {
  status: "idle" | "success" | "error";
  message: string;
  /** Echoed back on error so the form keeps what the visitor typed. */
  fields?: ContactFormData;
};

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const singleLine = (value: string) => value.replace(/[\r\n]+/g, " ").trim();

const getClientIp = async () => {
  const h = await headers();
  return (
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "unknown"
  );
};

export async function sendContactMessage(
  _prev: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const fields: ContactFormData = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    message: String(formData.get("message") ?? ""),
  };

  // Honeypot: real visitors never see or fill this field. Pretend success.
  if (String(formData.get("website") ?? "").trim()) {
    return { status: "success", message: "Message sent successfully!" };
  }

  const error = validateContactForm(fields);
  if (error) return { status: "error", message: error, fields };

  // Used by E2E tests and Lighthouse CI: never sends email and skips the
  // per-IP rate limit (every test shares one IP).
  if (process.env.CONTACT_DRY_RUN === "1") {
    return { status: "success", message: "Message sent successfully!" };
  }

  if (!contactLimiter.check(await getClientIp())) {
    return {
      status: "error",
      message: "Too many messages. Please try again in a few minutes.",
      fields,
    };
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[contact] RESEND_API_KEY is not set");
    return {
      status: "error",
      message: `Sorry, the form isn't available right now. Please email ${PERSONAL_INFO.email} directly.`,
      fields,
    };
  }

  const name = singleLine(fields.name);
  const email = fields.email.trim();
  const message = fields.message.trim();

  try {
    const resend = new Resend(apiKey);
    const { error: sendError } = await resend.emails.send({
      from:
        process.env.CONTACT_FROM_EMAIL ?? "Portfolio <onboarding@resend.dev>",
      to: process.env.CONTACT_TO_EMAIL ?? PERSONAL_INFO.email,
      replyTo: email,
      subject: `New portfolio message from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      html: `<p><strong>Name:</strong> ${escapeHtml(name)}<br/><strong>Email:</strong> ${escapeHtml(email)}</p><p style="white-space:pre-wrap">${escapeHtml(message)}</p>`,
    });

    if (sendError) {
      console.error("[contact] Resend error:", sendError);
      return {
        status: "error",
        message: "Sorry, your message couldn't be sent. Please try again.",
        fields,
      };
    }
  } catch (err) {
    console.error("[contact] Unexpected error:", err);
    return {
      status: "error",
      message: "Sorry, your message couldn't be sent. Please try again.",
      fields,
    };
  }

  return { status: "success", message: "Message sent successfully!" };
}
