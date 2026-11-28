import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import CarouselControls from "@/components/ui/CarouselControls";
import Projects from "@/components/sections/Projects";
import Testimonials from "@/components/sections/Testimonials";
import { categories, projects, testimonials } from "@/data";

describe("CarouselControls", () => {
  const setup = (overrides = {}) => {
    const props = {
      count: 4,
      index: 1,
      onSelect: vi.fn(),
      onPrev: vi.fn(),
      onNext: vi.fn(),
      label: "items",
      ...overrides,
    };
    render(<CarouselControls {...props} />);
    return props;
  };

  it("renders one dot per position and marks the current one", () => {
    setup();
    const dots = screen.getAllByRole("button", { name: /go to items slide/i });
    expect(dots).toHaveLength(4);
    expect(dots[1]).toHaveAttribute("aria-current", "true");
    expect(dots[0]).not.toHaveAttribute("aria-current");
  });

  it("calls the handlers", async () => {
    const user = userEvent.setup();
    const props = setup();
    await user.click(screen.getByRole("button", { name: "Previous items" }));
    await user.click(screen.getByRole("button", { name: "Next items" }));
    await user.click(
      screen.getByRole("button", { name: "Go to items slide 3" }),
    );
    expect(props.onPrev).toHaveBeenCalledOnce();
    expect(props.onNext).toHaveBeenCalledOnce();
    expect(props.onSelect).toHaveBeenCalledWith(2);
  });

  it("disables arrows when asked", () => {
    setup({ prevDisabled: true, nextDisabled: true });
    expect(
      screen.getByRole("button", { name: "Previous items" }),
    ).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next items" })).toBeDisabled();
  });

  it("renders nothing for a single position", () => {
    const { container } = render(
      <CarouselControls
        count={1}
        index={0}
        onSelect={vi.fn()}
        onPrev={vi.fn()}
        onNext={vi.fn()}
        label="items"
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("dot buttons meet the 24px minimum target size", () => {
    setup();
    screen
      .getAllByRole("button", { name: /go to items slide/i })
      .forEach((dot) => expect(dot).toHaveClass("size-6"));
  });
});

describe("Projects", () => {
  it("renders every project and every category filter", () => {
    render(<Projects />);
    const list = screen.getByRole("list");
    expect(within(list).getAllByRole("listitem")).toHaveLength(projects.length);
    const group = screen.getByRole("group", {
      name: "Filter projects by category",
    });
    expect(within(group).getAllByRole("button")).toHaveLength(
      categories.length,
    );
    expect(within(group).getByRole("button", { name: "All" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it.each(categories.filter((c) => c !== "All"))(
    "filters to %s",
    async (category) => {
      const user = userEvent.setup();
      render(<Projects />);
      await user.click(screen.getByRole("button", { name: category }));
      expect(screen.getByRole("button", { name: category })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      const expected = projects.filter((p) => p.category === category);
      const items = within(screen.getByRole("list")).getAllByRole("listitem");
      expect(items).toHaveLength(expected.length);
      expected.forEach((p) =>
        expect(
          screen.getByRole("heading", { name: p.title }),
        ).toBeInTheDocument(),
      );
    },
  );

  it("project images have alt text and external links are safe", () => {
    render(<Projects />);
    projects.forEach((p) =>
      expect(screen.getByAltText(p.title)).toBeInTheDocument(),
    );
    screen
      .getAllByRole("link", { name: /view (demo|source code) of/i })
      .forEach((link) =>
        expect(link).toHaveAttribute("rel", "noopener noreferrer"),
      );
  });
});

describe("Testimonials", () => {
  it("renders every testimonial with an accessible rating", () => {
    render(<Testimonials />);
    testimonials.forEach((t) => {
      expect(screen.getByText(t.name)).toBeInTheDocument();
      expect(
        screen.getAllByRole("img", { name: `Rated ${t.rating} out of 5` })
          .length,
      ).toBeGreaterThan(0);
    });
    expect(
      screen.getByRole("region", { name: "Client testimonials" }),
    ).toBeInTheDocument();
  });
});
