import { act, render, renderHook, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCarousel } from "@/hooks/useCarousel";
import { useScrollSpy } from "@/hooks/useScrollSpy";

const flushFrame = () =>
  act(async () => {
    await new Promise((r) => setTimeout(r, 20));
  });

describe("useScrollSpy", () => {
  const sections: Record<string, [top: number, height: number]> = {
    about: [800, 600],
    skills: [1400, 800],
    contact: [2200, 700],
  };

  beforeEach(() => {
    for (const [id, [top, height]] of Object.entries(sections)) {
      const el = document.createElement("section");
      el.id = id;
      Object.defineProperty(el, "offsetTop", { value: top });
      Object.defineProperty(el, "offsetHeight", { value: height });
      document.body.appendChild(el);
    }
  });

  afterEach(() => {
    document.body.innerHTML = "";
    window.scrollY = 0;
  });

  const ids = Object.keys(sections);

  const scrollTo = async (y: number) => {
    window.scrollY = y;
    window.dispatchEvent(new Event("scroll"));
    await flushFrame();
  };

  it("is empty above the first section", () => {
    const { result } = renderHook(() => useScrollSpy(ids, 100));
    expect(result.current).toBe("");
  });

  it("tracks the section under the scroll position plus offset", async () => {
    const { result } = renderHook(() => useScrollSpy(ids, 100));
    await scrollTo(750);
    expect(result.current).toBe("about");
    await scrollTo(1350);
    expect(result.current).toBe("skills");
    await scrollTo(2500);
    expect(result.current).toBe("contact");
    await scrollTo(0);
    expect(result.current).toBe("");
  });

  it("removes listeners on unmount", () => {
    const spy = vi.spyOn(window, "removeEventListener");
    const { unmount } = renderHook(() => useScrollSpy(ids));
    unmount();
    expect(spy).toHaveBeenCalledWith("scroll", expect.any(Function));
    spy.mockRestore();
  });
});

/** Minimal carousel with a fake layout: 300px viewport, 100px slides. */
const TestCarousel = ({
  count,
  viewport = 300,
  slide = 100,
}: {
  count: number;
  viewport?: number;
  slide?: number;
}) => {
  const {
    ref,
    index,
    perView,
    maxIndex,
    pageCount,
    next,
    prev,
    scrollToIndex,
  } = useCarousel<HTMLDivElement>(count);

  const setRef = (el: HTMLDivElement | null) => {
    ref.current = el;
    if (!el) return;
    Object.defineProperty(el, "clientWidth", {
      value: viewport,
      configurable: true,
    });
    Object.defineProperty(el, "scrollWidth", {
      value: count * slide,
      configurable: true,
    });
    el.getBoundingClientRect = () => ({ left: 0 }) as DOMRect;
  };

  const setItem = (i: number) => (el: HTMLDivElement | null) => {
    if (!el) return;
    Object.defineProperty(el, "offsetWidth", {
      value: slide,
      configurable: true,
    });
    el.getBoundingClientRect = () =>
      ({ left: i * slide - (el.parentElement?.scrollLeft ?? 0) }) as DOMRect;
  };

  return (
    <div>
      <div ref={setRef} data-testid="track">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} data-carousel-item="" ref={setItem(i)} />
        ))}
      </div>
      <output data-testid="state">
        {JSON.stringify({ index, perView, maxIndex, pageCount })}
      </output>
      <button onClick={() => next()}>next</button>
      <button onClick={() => prev()}>prev</button>
      <button onClick={() => next(true)}>next-loop</button>
      <button onClick={() => prev(true)}>prev-loop</button>
      <button onClick={() => scrollToIndex(2)}>go-2</button>
    </div>
  );
};

const state = () => JSON.parse(screen.getByTestId("state").textContent!);

describe("useCarousel", () => {
  it("measures slides per view and the number of pages", async () => {
    render(<TestCarousel count={6} />);
    await flushFrame();
    expect(state()).toEqual({
      index: 0,
      perView: 3,
      maxIndex: 3,
      pageCount: 4,
    });
  });

  it("uses one slide per view on narrow screens", async () => {
    render(<TestCarousel count={4} viewport={100} slide={100} />);
    await flushFrame();
    expect(state()).toMatchObject({ perView: 1, maxIndex: 3, pageCount: 4 });
  });

  it("moves forward/back and clamps at the ends", async () => {
    render(<TestCarousel count={6} />);
    await flushFrame();
    const track = screen.getByTestId("track");

    act(() => screen.getByText("next").click());
    expect(state().index).toBe(1);
    expect(track.scrollLeft).toBe(100);

    act(() => screen.getByText("go-2").click());
    expect(state().index).toBe(2);
    expect(track.scrollLeft).toBe(200);

    act(() => screen.getByText("prev").click());
    act(() => screen.getByText("prev").click());
    act(() => screen.getByText("prev").click());
    expect(state().index).toBe(0);
  });

  it("loops when asked", async () => {
    render(<TestCarousel count={4} viewport={100} slide={100} />);
    await flushFrame();
    act(() => screen.getByText("prev-loop").click());
    expect(state().index).toBe(3);
    act(() => screen.getByText("next-loop").click());
    expect(state().index).toBe(0);
  });

  it("follows native scrolling (swipes)", async () => {
    render(<TestCarousel count={6} />);
    await flushFrame();
    const track = screen.getByTestId("track");
    track.scrollLeft = 190;
    track.dispatchEvent(new Event("scroll"));
    await flushFrame();
    expect(state().index).toBe(2);
  });
});
