import { useCallback, useEffect, useRef, useState } from "react";

const ITEM_SELECTOR = "[data-carousel-item]";

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Scroll-snap carousel state. Mark each slide with `data-carousel-item`.
 * - positions are measured from the DOM, so it works for 1, 2 or 3 slides
 *   per view and stays correct after resizes,
 * - the active index follows native swipes / trackpad scrolling.
 */
export const useCarousel = <T extends HTMLElement = HTMLDivElement>(
  itemCount: number,
) => {
  const ref = useRef<T | null>(null);
  const [index, setIndex] = useState(0);
  const [perView, setPerView] = useState(1);

  const maxIndex = Math.max(0, itemCount - perView);

  const getItems = useCallback(
    () =>
      ref.current
        ? Array.from(ref.current.querySelectorAll<HTMLElement>(ITEM_SELECTOR))
        : [],
    [],
  );

  const getOffset = useCallback((item: HTMLElement) => {
    const container = ref.current!;
    return (
      item.getBoundingClientRect().left -
      container.getBoundingClientRect().left +
      container.scrollLeft
    );
  }, []);

  const measure = useCallback(() => {
    const container = ref.current;
    if (!container) return;
    const items = getItems();
    if (items.length === 0) return;

    const itemWidth = items[0].offsetWidth || container.clientWidth || 1;
    const visible = Math.max(
      1,
      Math.min(items.length, Math.round(container.clientWidth / itemWidth)),
    );
    setPerView(visible);

    let nearest = 0;
    let best = Number.POSITIVE_INFINITY;
    items.forEach((item, i) => {
      const distance = Math.abs(getOffset(item) - container.scrollLeft);
      if (distance < best) {
        best = distance;
        nearest = i;
      }
    });

    // At the end of the track the last "page" can't align to its first item.
    const atEnd =
      container.scrollLeft + container.clientWidth >= container.scrollWidth - 2;
    const max = Math.max(0, items.length - visible);
    setIndex(atEnd && container.scrollLeft > 0 ? max : Math.min(nearest, max));
  }, [getItems, getOffset]);

  const scrollToIndex = useCallback(
    (target: number) => {
      const container = ref.current;
      const items = getItems();
      if (!container || items.length === 0) return;

      const clamped = Math.max(0, Math.min(target, items.length - 1));
      setIndex(Math.min(clamped, Math.max(0, items.length - perView)));
      container.scrollTo({
        left: getOffset(items[clamped]),
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    },
    [getItems, getOffset, perView],
  );

  const next = useCallback(
    (loop = false) =>
      scrollToIndex(index >= maxIndex ? (loop ? 0 : maxIndex) : index + 1),
    [index, maxIndex, scrollToIndex],
  );

  const prev = useCallback(
    (loop = false) =>
      scrollToIndex(index <= 0 ? (loop ? maxIndex : 0) : index - 1),
    [index, maxIndex, scrollToIndex],
  );

  const reset = useCallback(() => {
    setIndex(0);
    ref.current?.scrollTo({ left: 0, behavior: "auto" });
  }, []);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;

    let frame = 0;
    const schedule = () => {
      if (!frame)
        frame = window.requestAnimationFrame(() => {
          frame = 0;
          measure();
        });
    };

    measure();
    container.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(schedule);
      observer.observe(container);
    }

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      container.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer?.disconnect();
    };
  }, [measure, itemCount]);

  return {
    ref,
    index,
    perView,
    maxIndex,
    pageCount: maxIndex + 1,
    scrollToIndex,
    next,
    prev,
    reset,
  };
};
