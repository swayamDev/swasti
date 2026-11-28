"use client";

import Image from "next/image";
import {
  SiPython,
  SiTensorflow,
  SiPytorch,
  SiScikitlearn,
  SiPandas,
} from "react-icons/si";
import { HiChevronDown, HiSparkles } from "react-icons/hi2";
import RadialGradientBackground from "../backgrounds/RadialGradientBackground";
import FadeIn from "../animations/FadeIn";
import { PERSONAL_INFO, STATS } from "@/utils/constants";

const techIcons = [SiPython, SiTensorflow, SiPytorch, SiScikitlearn, SiPandas];

const Hero = () => {
  return (
    <section
      id="hero"
      className="relative flex min-h-svh items-center overflow-hidden bg-black"
    >
      <RadialGradientBackground variant="hero" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-28 pb-20 sm:px-6 lg:px-8 lg:pt-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
          {/* LEFT COLUMN */}
          <div className="text-left">
            <FadeIn delay={0}>
              <div className="from-primary/10 via-primary/15 to-primary/20 border-primary/20 mb-8 inline-flex items-center gap-2.5 rounded-full border bg-linear-to-r px-4.5 py-2.75">
                <HiSparkles
                  className="size-4 shrink-0 text-white"
                  aria-hidden="true"
                />
                <span className="text-xs tracking-wide text-white md:text-sm">
                  {PERSONAL_INFO.title} · Based in {PERSONAL_INFO.location}
                </span>
              </div>
            </FadeIn>

            <FadeIn delay={100}>
              <h1 className="mb-6 font-normal text-white">
                Building Intelligent Systems with AI & Data
              </h1>
            </FadeIn>

            <FadeIn delay={200}>
              <p className="mb-8 max-w-xl text-lg leading-relaxed text-white/70">
                {PERSONAL_INFO.tagline}. Turning complex data into scalable ML
                solutions that drive real-world impact.
              </p>
            </FadeIn>

            <FadeIn delay={300}>
              <a
                href="#contact"
                className="mb-12 inline-flex items-center gap-2 rounded-full border border-white bg-white px-7 py-3.5 text-base font-medium text-[#212121] transition-colors duration-300 hover:bg-gray-100"
              >
                Get in Touch
              </a>
            </FadeIn>

            <FadeIn delay={400}>
              <dl className="grid max-w-full grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
                {STATS.map((stat) => (
                  <div
                    key={stat.label}
                    className="flex flex-col-reverse border-l border-white/30 pl-4 text-left"
                  >
                    <dt className="text-sm leading-snug text-white">
                      {stat.label}
                    </dt>
                    <dd className="text-primary mb-2 font-mono text-2xl font-normal sm:mb-4">
                      {stat.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </FadeIn>
          </div>

          {/* RIGHT COLUMN */}
          <FadeIn delay={200}>
            <div className="relative flex justify-center lg:justify-end">
              <div className="group relative aspect-4/5 w-full max-w-125 overflow-hidden rounded-2xl">
                {/* Gradient Border */}
                <div className="absolute inset-0 overflow-hidden rounded-2xl">
                  <div className="from-primary/20 via-primary/10 to-primary animate-spin-slow h-full w-full rounded-2xl bg-linear-to-br" />
                </div>

                {/* Image */}
                <div className="relative m-px h-[calc(100%-2px)] overflow-hidden rounded-2xl">
                  <Image
                    src="/hero.webp"
                    alt={`${PERSONAL_INFO.name} — ${PERSONAL_INFO.title}`}
                    fill
                    loading="eager"
                    fetchPriority="high"
                    className="object-cover"
                    sizes="(max-width: 540px) 100vw, 500px"
                  />
                </div>

                {/* Tech Icons */}
                <div className="absolute bottom-4 left-1/2 z-20 -translate-x-1/2 sm:bottom-6 sm:left-6 sm:translate-x-0">
                  <div
                    className="flex items-center gap-3 rounded-full border border-white/10 bg-black/40 px-5 py-3 backdrop-blur-sm sm:gap-4 sm:px-6"
                    aria-hidden="true"
                  >
                    {techIcons.map((Icon, i) => (
                      <div
                        key={i}
                        className="flex size-6 items-center justify-center transition-transform duration-300 hover:scale-110"
                      >
                        <Icon
                          className="text-primary size-full"
                          aria-hidden="true"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 animate-bounce sm:block"
        aria-hidden="true"
      >
        <HiChevronDown className="size-6 text-white/50" aria-hidden="true" />
      </div>
    </section>
  );
};

export default Hero;
