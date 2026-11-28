import { render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Home from "@/app/page";
import FadeIn from "@/components/animations/FadeIn";
import Footer from "@/components/layout/Footer";
import About from "@/components/sections/About";
import Hero from "@/components/sections/Hero";
import Services from "@/components/sections/Services";
import Skills from "@/components/sections/Skills";
import { services, skills } from "@/data";
import { NAV_LINKS, PERSONAL_INFO, STATS } from "@/utils/constants";

describe("FadeIn", () => {
  it("renders children visibly (never hidden in server HTML)", () => {
    render(
      <FadeIn delay={250} duration={700}>
        <p>Hello</p>
      </FadeIn>,
    );
    const wrapper = screen.getByText("Hello").parentElement!;
    expect(wrapper).toHaveAttribute("data-fade-in");
    expect(wrapper).not.toHaveClass("fade-pending");
    expect(wrapper.style.getPropertyValue("--fade-delay")).toBe("250ms");
    expect(wrapper.style.getPropertyValue("--fade-duration")).toBe("700ms");
  });

  describe("with IntersectionObserver", () => {
    let callback: IntersectionObserverCallback;
    const disconnect = vi.fn();

    beforeEach(() => {
      vi.stubGlobal(
        "IntersectionObserver",
        vi.fn(function (this: unknown, cb: IntersectionObserverCallback) {
          callback = cb;
          return { observe: vi.fn(), disconnect, unobserve: vi.fn() };
        }),
      );
    });

    afterEach(() => {
      vi.unstubAllGlobals();
      vi.restoreAllMocks();
    });

    const mockTop = (top: number) =>
      vi
        .spyOn(HTMLElement.prototype, "getBoundingClientRect")
        .mockReturnValue({ top } as DOMRect);

    it("leaves above-the-fold content untouched", () => {
      mockTop(10);
      render(
        <FadeIn>
          <p>Top</p>
        </FadeIn>,
      );
      expect(screen.getByText("Top").parentElement).not.toHaveClass(
        "fade-pending",
      );
      expect(IntersectionObserver).not.toHaveBeenCalled();
    });

    it("hides below-the-fold content and reveals it on intersection", () => {
      mockTop(window.innerHeight + 500);
      render(
        <FadeIn>
          <p>Below</p>
        </FadeIn>,
      );
      const wrapper = screen.getByText("Below").parentElement!;
      expect(wrapper).toHaveClass("fade-pending");

      callback(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
      expect(wrapper).not.toHaveClass("fade-pending");
      expect(wrapper).toHaveClass("fade-reveal");
      expect(disconnect).toHaveBeenCalled();
    });

    it("does nothing when reduced motion is preferred", () => {
      mockTop(window.innerHeight + 500);
      vi.spyOn(window, "matchMedia").mockReturnValue({
        matches: true,
      } as MediaQueryList);
      render(
        <FadeIn>
          <p>Calm</p>
        </FadeIn>,
      );
      expect(screen.getByText("Calm").parentElement).not.toHaveClass(
        "fade-pending",
      );
    });
  });
});

describe("Hero", () => {
  it("has a single h1, a CTA anchor and all stats", () => {
    render(<Hero />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Get in Touch" })).toHaveAttribute(
      "href",
      "#contact",
    );
    STATS.forEach((s) => {
      expect(screen.getByText(s.label)).toBeInTheDocument();
      expect(screen.getByText(s.value)).toBeInTheDocument();
    });
    expect(screen.getByAltText(new RegExp(PERSONAL_INFO.name))).toBeVisible();
  });
});

describe("About", () => {
  it("links to the resume", () => {
    render(<About />);
    const link = screen.getByRole("link", { name: /download resume/i });
    expect(link).toHaveAttribute("href", PERSONAL_INFO.resume);
    expect(link).toHaveAttribute("target", "_blank");
  });
});

describe("Skills", () => {
  it("renders all 12 grouped skills in three categories", () => {
    render(<Skills />);
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(3);
    skills.forEach((s) => expect(screen.getByText(s.name)).toBeInTheDocument());
  });
});

describe("Services", () => {
  it("renders every service", () => {
    render(<Services />);
    services.forEach((s) =>
      expect(
        screen.getByRole("heading", { name: s.title }),
      ).toBeInTheDocument(),
    );
  });
});

describe("Footer", () => {
  it("has quick links to every section and a current copyright year", () => {
    render(<Footer />);
    const footer = screen.getByRole("contentinfo");
    NAV_LINKS.forEach((l) =>
      expect(
        within(footer).getByRole("link", { name: l.label }),
      ).toHaveAttribute("href", `#${l.id}`),
    );
    expect(footer).toHaveTextContent(String(new Date().getFullYear()));
  });
});

describe("Home page", () => {
  it("renders every navigable section with a matching id", () => {
    const { container } = render(<Home />);
    expect(screen.getByRole("main")).toHaveAttribute("id", "main-content");
    ["hero", ...NAV_LINKS.map((l) => l.id), "testimonials"].forEach((id) =>
      expect(container.querySelector(`section#${id}`)).not.toBeNull(),
    );
  });

  it("has exactly one h1 and no skipped heading levels", () => {
    const { container } = render(<Home />);
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    const levels = [...container.querySelectorAll("h1,h2,h3,h4,h5,h6")].map(
      (h) => Number(h.tagName[1]),
    );
    levels.reduce((prev, level) => {
      expect(level - prev).toBeLessThanOrEqual(1);
      return level;
    });
  });

  it("gives every image alt text", () => {
    const { container } = render(<Home />);
    container
      .querySelectorAll("img")
      .forEach((img) => expect(img.getAttribute("alt")).toBeTruthy());
  });
});
