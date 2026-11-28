"use client";

import { useScrollSpy } from "@/hooks/useScrollSpy";
import { NAV_LINKS, PERSONAL_INFO } from "@/utils/constants";
import { useEffect, useState } from "react";
import { HiBars3, HiXMark } from "react-icons/hi2";
import { LuBrain } from "react-icons/lu";

const SECTION_IDS = NAV_LINKS.map((link) => link.id);

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const activeSection = useScrollSpy(SECTION_IDS, 100);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isMenuOpen]);

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header
      className={`fixed top-0 right-0 left-0 z-1000 w-full py-3 transition-colors duration-300 md:py-4 ${
        isScrolled || isMenuOpen
          ? "bg-black/70 backdrop-blur-lg"
          : "bg-transparent"
      }`}
    >
      <a
        href="#main-content"
        className="focus:text-primary sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-1001 focus:rounded-lg focus:bg-black focus:px-4 focus:py-2"
      >
        Skip to content
      </a>

      <div className="mx-auto max-w-330 px-4 sm:px-5">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <a
            href="#hero"
            onClick={closeMenu}
            className="flex min-h-11 items-center gap-2 transition-opacity hover:opacity-80"
          >
            <LuBrain className="text-primary size-6" aria-hidden="true" />
            <span className="from-primary via-primary/50 to-primary/30 bg-linear-to-r bg-clip-text text-2xl font-bold text-transparent">
              {PERSONAL_INFO.name.split(" ")[0]}
            </span>
          </a>

          {/* Desktop Navigation */}
          <nav
            className="hidden items-center gap-5 md:flex lg:gap-7"
            aria-label="Main navigation"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                aria-current={activeSection === link.id ? "true" : undefined}
                className={`py-2 text-base font-medium transition-colors duration-300 ${
                  activeSection === link.id
                    ? "text-white"
                    : "text-white/70 hover:text-white"
                }`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* CTA */}
          <a
            href="#contact"
            className="hidden rounded-full border border-white bg-white px-6 py-3 text-base font-medium text-[#212121] transition-colors duration-300 hover:bg-white/90 md:inline-flex lg:px-7 lg:py-3.5"
          >
            Hire Me
          </a>

          {/* Mobile toggle */}
          <button
            type="button"
            className="-mr-2 flex size-11 items-center justify-center text-white md:hidden"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
          >
            {isMenuOpen ? (
              <HiXMark className="size-6" aria-hidden="true" />
            ) : (
              <HiBars3 className="size-6" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <nav
            id="mobile-menu"
            aria-label="Mobile navigation"
            className="absolute top-full right-0 left-0 flex max-h-[calc(100svh-4rem)] flex-col gap-1 overflow-y-auto bg-black/95 px-4 py-4 backdrop-blur-lg md:hidden"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={closeMenu}
                aria-current={activeSection === link.id ? "true" : undefined}
                className={`rounded-lg px-2 py-3 text-center text-base font-medium transition-colors duration-300 ${
                  activeSection === link.id
                    ? "text-white"
                    : "text-white/70 hover:text-white"
                }`}
              >
                {link.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={closeMenu}
              className="bg-primary hover:bg-primary/80 mt-2 w-full rounded-lg px-6 py-3 text-center font-medium text-black transition-colors duration-300"
            >
              Hire Me
            </a>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
