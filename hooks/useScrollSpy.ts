import { useEffect, useState } from "react";

/**
 * Returns the id of the section currently under the scroll position
 * (scrollY + offset). Returns "" when no section matches (e.g. the hero).
 * Pass a stable `sectionIds` array (module-level constant or memoized).
 */
export const useScrollSpy = (sectionIds: string[], offset: number = 100) => {
  const [activeSection, setActiveSection] = useState<string>("");

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const scrollPosition = window.scrollY + offset;
      let current = "";

      // Loop backwards so later sections win when they overlap.
      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const section = document.getElementById(sectionIds[i]);
        if (!section) continue;

        const { offsetTop, offsetHeight } = section;
        if (
          scrollPosition >= offsetTop &&
          scrollPosition < offsetTop + offsetHeight
        ) {
          current = sectionIds[i];
          break;
        }
      }

      setActiveSection(current);
    };

    const handleScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [sectionIds, offset]);

  return activeSection;
};
