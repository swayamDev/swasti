"use client";

import React, { useEffect, useRef } from "react";

interface FadeInProps {
  children: React.ReactNode;
  /** Stagger delay in ms once the element scrolls into view. */
  delay?: number;
  /** Animation duration in ms. */
  duration?: number;
  className?: string;
}

/**
 * Progressive fade-in on scroll.
 * - Server HTML is always visible, so content never waits for JavaScript
 *   and above-the-fold text is never delayed (good for LCP).
 * - After hydration, only elements still *below* the fold are hidden and
 *   then revealed when they scroll into view, so nothing animates during load.
 * - Skipped entirely for `prefers-reduced-motion: reduce`.
 * Classes are toggled directly on the DOM node to avoid re-renders.
 */
const FadeIn = ({
  children,
  delay = 0,
  duration = 500,
  className = "",
}: FadeInProps) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    // Already on screen: leave it as server-rendered.
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    el.classList.add("fade-pending");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.classList.remove("fade-pending");
        el.classList.add("fade-reveal");
        observer.disconnect();
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      el.classList.remove("fade-pending");
    };
  }, []);

  return (
    <div
      ref={ref}
      data-fade-in=""
      className={className || undefined}
      style={
        {
          "--fade-delay": `${delay}ms`,
          "--fade-duration": `${duration}ms`,
        } as React.CSSProperties
      }
    >
      {children}
    </div>
  );
};

export default FadeIn;
