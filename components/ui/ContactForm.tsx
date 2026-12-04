"use client";

import { useActionState, useRef, useState } from "react";
import { BiSolidPaperPlane } from "react-icons/bi";
import {
  sendContactMessage,
  type ContactFormState,
  type ContactValidationResult,
} from "@/app/actions/contact";
import {
  CONTACT_LIMITS,
  validateContactForm,
  type ContactFormData,
} from "@/utils/validation";

const initialState: ContactFormState = { status: "idle", message: "" };

const inputClass =
  "focus:border-primary/50 focus:ring-primary/50 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-white/40 transition-all duration-300 focus:ring-2 focus:outline-none disabled:opacity-60";

type ContactFormProps = {
  /** Injectable for tests; defaults to the contact validation Server Action. */
  action?: (
    prev: ContactFormState,
    formData: FormData,
  ) => Promise<ContactValidationResult>;
};

const ContactForm = ({ action = sendContactMessage }: ContactFormProps) => {
  const submitting = useRef(false);
  const [state, formAction, pending] = useActionState(
    async (
      previous: ContactFormState,
      formData: FormData,
    ): Promise<ContactFormState> => {
      const fields = {
        name: String(formData.get("name") ?? ""),
        email: String(formData.get("email") ?? ""),
        message: String(formData.get("message") ?? ""),
      };
      const failure: ContactFormState = {
        status: "error",
        message: "Sorry, your message couldn't be sent. Please try again.",
        fields,
      };

      try {
        const result = await action(previous, formData);
        if (result.status !== "ready") return result;

        const response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            access_key: result.accessKey,
            ...result.fields,
            replyto: result.fields.email,
            subject: "New portfolio message",
            botcheck: false,
          }),
          signal: AbortSignal.timeout(10000),
          redirect: "error",
        });

        if (response.status === 429) {
          return {
            ...failure,
            message: "Too many messages. Please try again later.",
          };
        }
        if (!response.ok || (await response.json())?.success !== true) {
          return failure;
        }
        return { status: "success", message: "Message sent successfully!" };
      } catch {
        return failure;
      } finally {
        submitting.current = false;
      }
    },
    initialState,
  );
  // Instant client-side feedback; the server re-validates everything.
  const [clientError, setClientError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    if (submitting.current || pending) {
      e.preventDefault();
      return;
    }

    const fields = new FormData(e.currentTarget);
    const data: ContactFormData = {
      name: String(fields.get("name") ?? ""),
      email: String(fields.get("email") ?? ""),
      message: String(fields.get("message") ?? ""),
    };
    const error = validateContactForm(data);
    if (error) {
      e.preventDefault();
      setClientError(error);
      return;
    }
    submitting.current = true;
    setClientError(null);
  };

  const isError = Boolean(clientError) || state.status === "error";
  const feedback =
    clientError ?? (state.status !== "idle" ? state.message : "");
  const values = state.status === "error" ? state.fields : undefined;

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      className="space-y-6"
      noValidate
      aria-busy={pending}
    >
      <div>
        <label
          htmlFor="name"
          className="mb-2 block text-sm font-medium text-white/80"
        >
          Name
        </label>
        <input
          id="name"
          type="text"
          name="name"
          placeholder="Your name"
          autoComplete="name"
          maxLength={CONTACT_LIMITS.name}
          defaultValue={values?.name}
          disabled={pending}
          className={inputClass}
        />
      </div>

      <div>
        <label
          htmlFor="email"
          className="mb-2 block text-sm font-medium text-white/80"
        >
          Email
        </label>
        <input
          id="email"
          type="email"
          name="email"
          placeholder="your@email.com"
          autoComplete="email"
          maxLength={CONTACT_LIMITS.email}
          defaultValue={values?.email}
          disabled={pending}
          className={inputClass}
        />
      </div>

      <div>
        <label
          htmlFor="message"
          className="mb-2 block text-sm font-medium text-white/80"
        >
          Message
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          placeholder="Tell me about your project..."
          maxLength={CONTACT_LIMITS.message}
          defaultValue={values?.message}
          disabled={pending}
          className={`${inputClass} resize-none`}
        />
      </div>

      {/* Honeypot for bots: hidden from people and assistive tech. */}
      <div
        className="absolute -left-[9999px] h-px w-px overflow-hidden"
        aria-hidden="true"
      >
        <label htmlFor="website">Website</label>
        <input
          id="website"
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="bg-primary hover:bg-primary/90 hover:shadow-primary/30 group flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 font-medium text-black transition-all duration-300 hover:shadow-2xl disabled:cursor-wait disabled:opacity-70"
      >
        <span>{pending ? "Sending…" : "Send Message"}</span>
        <BiSolidPaperPlane
          className={`size-5 transition-transform duration-300 group-hover:translate-x-1 ${pending ? "animate-pulse" : ""}`}
          aria-hidden="true"
        />
      </button>

      <div aria-live="polite">
        {feedback && (
          <div
            role={isError ? "alert" : "status"}
            className={`rounded-xl p-4 text-sm ${
              isError
                ? "border border-red-500/30 bg-red-500/10 text-red-400"
                : "border border-green-500/30 bg-green-500/10 text-green-400"
            }`}
          >
            {feedback}
          </div>
        )}
      </div>
    </form>
  );
};

export default ContactForm;
