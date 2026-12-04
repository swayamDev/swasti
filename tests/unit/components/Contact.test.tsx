import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ContactFormState } from "@/app/actions/contact";
import Contact from "@/components/sections/Contact";
import ContactForm from "@/components/ui/ContactForm";
import { PERSONAL_INFO } from "@/utils/constants";

vi.mock("@/app/actions/contact", () => ({
  sendContactMessage: vi.fn(),
}));

type Action = (p: ContactFormState, f: FormData) => Promise<ContactFormState>;

const ready = {
  status: "ready" as const,
  accessKey: "test-form-key",
  fields: { name: "Ada", email: "ada@example.com", message: "Hi" },
};

afterEach(() => vi.unstubAllGlobals());

const fill = async (
  user: ReturnType<typeof userEvent.setup>,
  values: { name?: string; email?: string; message?: string },
) => {
  if (values.name) await user.type(screen.getByLabelText("Name"), values.name);
  if (values.email)
    await user.type(screen.getByLabelText("Email"), values.email);
  if (values.message)
    await user.type(screen.getByLabelText("Message"), values.message);
};

const submit = () =>
  userEvent.click(screen.getByRole("button", { name: /send message/i }));

describe("Contact section", () => {
  it("renders a labelled form and contact details", () => {
    render(<Contact />);
    expect(
      screen.getByRole("heading", { name: /let.s work together/i }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Name")).toHaveAttribute(
      "autocomplete",
      "name",
    );
    expect(screen.getByLabelText("Email")).toHaveAttribute("type", "email");
    expect(screen.getByLabelText("Message")).toHaveAttribute(
      "maxlength",
      "5000",
    );
    expect(
      screen.getByRole("link", { name: PERSONAL_INFO.email }),
    ).toHaveAttribute("href", `mailto:${PERSONAL_INFO.email}`);
  });

  it("opens social links in a new tab safely", () => {
    render(<Contact />);
    for (const name of ["GitHub", "LinkedIn", "X / Twitter"]) {
      const link = screen.getByRole("link", { name });
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  it("hides the honeypot field from assistive technology", () => {
    const { container } = render(<Contact />);
    const honeypot = container.querySelector('input[name="website"]')!;
    expect(honeypot).toHaveAttribute("tabindex", "-1");
    expect(honeypot.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(screen.queryByRole("textbox", { name: "Website" })).toBeNull();
  });
});

describe("ContactForm", () => {
  it("posts validated data to Web3Forms once while delivery is pending", async () => {
    let resolve!: (response: Response) => void;
    const fetchMock = vi.fn(
      () => new Promise<Response>((done) => (resolve = done)),
    );
    vi.stubGlobal("fetch", fetchMock);
    const action = vi.fn().mockResolvedValue(ready);
    const { container } = render(<ContactForm action={action} />);
    await fill(userEvent.setup(), ready.fields);

    const form = container.querySelector("form")!;
    fireEvent.submit(form);
    fireEvent.submit(form);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(action).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.web3forms.com/submit",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          access_key: ready.accessKey,
          ...ready.fields,
          replyto: ready.fields.email,
          subject: "New portfolio message",
          botcheck: false,
        }),
      }),
    );
    expect(screen.getByRole("button", { name: /sending/i })).toBeDisabled();
    resolve(Response.json({ success: true }));
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Message sent successfully!",
    );
  });

  it.each([
    [429, "{}", "Too many messages"],
    [403, "{}", "couldn't be sent"],
    [200, '{"success":false,"message":"provider details"}', "couldn't be sent"],
    [200, "<html>invalid response</html>", "couldn't be sent"],
  ])("handles provider response %i safely", async (status, body, message) => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(body, { status })),
    );
    render(<ContactForm action={vi.fn().mockResolvedValue(ready)} />);
    await fill(userEvent.setup(), ready.fields);
    await submit();

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    expect(screen.getByLabelText("Message")).toHaveValue(ready.fields.message);
  });

  it("handles a failed network request", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    render(<ContactForm action={vi.fn().mockResolvedValue(ready)} />);
    await fill(userEvent.setup(), ready.fields);
    await submit();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "couldn't be sent",
    );
  });

  it("shows client-side errors without calling the server", async () => {
    const action = vi.fn<Action>();
    const user = userEvent.setup();
    render(<ContactForm action={action} />);

    await submit();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Please fill in all fields.",
    );

    await fill(user, { name: "Ada", email: "not-an-email", message: "Hi" });
    await submit();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Please enter a valid email address.",
    );
    expect(action).not.toHaveBeenCalled();
  });

  it("submits valid data, shows progress, then success", async () => {
    let resolve!: (s: ContactFormState) => void;
    const action = vi.fn<Action>(
      () => new Promise<ContactFormState>((r) => (resolve = r)),
    );
    const user = userEvent.setup();
    render(<ContactForm action={action} />);

    await fill(user, { name: "Ada", email: "ada@example.com", message: "Hi" });
    await submit();

    expect(
      await screen.findByRole("button", { name: /sending/i }),
    ).toBeDisabled();
    const formData = action.mock.calls[0][1];
    expect(Object.fromEntries(formData)).toMatchObject({
      name: "Ada",
      email: "ada@example.com",
      message: "Hi",
    });

    resolve({ status: "success", message: "Message sent successfully!" });
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Message sent successfully!",
    );
    await waitFor(() => expect(screen.getByLabelText("Name")).toHaveValue(""));
    expect(screen.getByRole("button", { name: /send message/i })).toBeEnabled();
  });

  it("keeps the visitor's text when the server returns an error", async () => {
    const action = vi.fn<Action>(async (_p, fd) => ({
      status: "error",
      message: "Sorry, your message couldn't be sent. Please try again.",
      fields: {
        name: String(fd.get("name")),
        email: String(fd.get("email")),
        message: String(fd.get("message")),
      },
    }));
    const user = userEvent.setup();
    render(<ContactForm action={action} />);

    await fill(user, {
      name: "Ada",
      email: "ada@example.com",
      message: "Keep me",
    });
    await submit();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "couldn't be sent",
    );
    expect(screen.getByLabelText("Name")).toHaveValue("Ada");
    expect(screen.getByLabelText("Email")).toHaveValue("ada@example.com");
    expect(screen.getByLabelText("Message")).toHaveValue("Keep me");
  });
});
