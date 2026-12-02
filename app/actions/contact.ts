"use server";

import { headers } from "next/headers";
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

export type ContactValidationResult =
  | ContactFormState
  | {
      status: "ready";
      accessKey: string;
      fields: ContactFormData;
    };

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
): Promise<ContactValidationResult> {
  const readText = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value : "";
  };
  const fields: ContactFormData = {
    name: readText("name"),
    email: readText("email"),
    message: readText("message"),
  };

  // Honeypot: real visitors never see or fill this field. Pretend success.
  if (readText("website").trim()) {
    return { status: "success", message: "Message sent successfully!" };
  }

  const error = validateContactForm(fields);
  if (error) return { status: "error", message: error, fields };

  if (/[<>,;:"()\\[\]]|\p{Cc}/u.test(fields.email.trim())) {
    return {
      status: "error",
      message: "Please enter a valid email address.",
      fields,
    };
  }

  // Lighthouse CI can validate without sending mail or consuming the rate limit.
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

  const accessKey = process.env.WEB3FORMS_ACCESS_KEY?.trim();
  if (!accessKey || accessKey === "your_web3forms_access_key") {
    return {
      status: "error",
      message: `Sorry, the form isn't available right now. Please email ${PERSONAL_INFO.email} directly.`,
      fields,
    };
  }

  return {
    status: "ready",
    accessKey,
    fields: {
      name: escapeHtml(fields.name.trim().replace(/\p{Cc}+/gu, " ")),
      email: fields.email.trim(),
      message: escapeHtml(
        fields.message
          .trim()
          .replace(/\r\n?/g, "\n")
          .replace(/\p{Cc}/gu, (char) =>
            char === "\n" || char === "\t" ? char : "",
          ),
      ),
    },
  };
}
