"use client";

import { useState } from "react";
import { projects, categories, categoryIcons, Category } from "@/data";
import { useCarousel } from "@/hooks/useCarousel";
import FadeIn from "../animations/FadeIn";
import ProjectCard from "../ui/ProjectCard";
import CarouselControls from "../ui/CarouselControls";
import { HiOutlineBriefcase } from "react-icons/hi2";

const Projects = () => {
  const [activeCategory, setActiveCategory] = useState<Category>("All");

  const filteredProjects =
    activeCategory === "All"
      ? projects
      : projects.filter((p) => p.category === activeCategory);

  const {
    ref: carouselRef,
    index: carouselIndex,
    pageCount,
    maxIndex,
    scrollToIndex,
    next,
    prev,
    reset,
  } = useCarousel<HTMLDivElement>(filteredProjects.length);

  const handleCategoryChange = (category: Category) => {
    setActiveCategory(category);
    reset();
  };

  return (
    <section id="projects" className="relative overflow-hidden bg-black py-20">
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="bg-primary/20 absolute top-1/3 right-0 size-96 rounded-full opacity-20 blur-3xl" />
        <div className="bg-primary/20 absolute bottom-1/3 left-0 size-96 rounded-full opacity-20 blur-3xl" />
        <div className="bg-primary/10 absolute top-1/2 right-1/3 size-96 rounded-full opacity-20 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeIn delay={0}>
          <div className="mb-12 text-center">
            <div className="border-primary/30 bg-primary/10 mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-2">
              <HiOutlineBriefcase
                className="text-primary size-4"
                aria-hidden="true"
              />
              <span className="text-primary text-sm font-medium">My Work</span>
            </div>

            <h2 className="mb-4 font-normal text-white">Featured Projects</h2>

            <p className="mx-auto max-w-2xl text-lg text-white/60">
              Showcasing my best work in AI/ML & Data Engineering
            </p>
          </div>
        </FadeIn>

        <FadeIn delay={100}>
          <div
            className="mb-12 flex flex-wrap justify-center gap-2 sm:mb-16 sm:gap-3"
            role="group"
            aria-label="Filter projects by category"
          >
            {categories.map((category) => {
              const Icon = categoryIcons[category];
              const isActive = activeCategory === category;

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategoryChange(category)}
                  aria-pressed={isActive}
                  className={`group relative isolate rounded-full px-4 py-2.5 font-medium transition sm:px-6 sm:py-3 ${
                    isActive ? "text-black" : "text-white/70 hover:text-white"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute inset-0 rounded-full transition ${
                      isActive
                        ? "bg-primary"
                        : "border border-white/10 bg-white/5 group-hover:bg-white/10"
                    }`}
                  />
                  <span className="relative flex items-center gap-2">
                    <Icon className="size-4" aria-hidden="true" />
                    <span className="text-sm">{category}</span>
                  </span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="bg-primary absolute inset-0 -z-10 rounded-full opacity-40 blur-xl"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </FadeIn>

        <FadeIn delay={200}>
          <div
            role="region"
            aria-roledescription="carousel"
            aria-label="Featured projects"
          >
            <div
              ref={carouselRef}
              className="hide-scrollbar snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
              tabIndex={0}
              aria-label="Projects list, scroll horizontally"
            >
              <ul className="flex gap-6 pb-4">
                {filteredProjects.map((project) => (
                  <li
                    key={project.id}
                    data-carousel-item=""
                    className="w-full shrink-0 snap-start md:w-[calc(50%-12px)] lg:w-[calc(33.333%-1rem)]"
                  >
                    <ProjectCard project={project} />
                  </li>
                ))}
              </ul>
            </div>

            <CarouselControls
              label="projects"
              count={pageCount}
              index={carouselIndex}
              onSelect={scrollToIndex}
              onPrev={() => prev()}
              onNext={() => next()}
              prevDisabled={carouselIndex === 0}
              nextDisabled={carouselIndex >= maxIndex}
              activeDotClassName="bg-primary"
            />
          </div>
        </FadeIn>
      </div>
    </section>
  );
};

export default Projects;
