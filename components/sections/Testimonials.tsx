"use client";

import Image from "next/image";
import { testimonials, testimonialStats } from "@/data";
import { useCarousel } from "@/hooks/useCarousel";
import { HiOutlineChatBubbleLeftRight, HiStar } from "react-icons/hi2";
import FadeIn from "../animations/FadeIn";
import CarouselControls from "../ui/CarouselControls";
import { FaQuoteLeft } from "react-icons/fa";

const Testimonials = () => {
  const {
    ref: carouselRef,
    index: carouselIndex,
    pageCount,
    scrollToIndex,
    next,
    prev,
  } = useCarousel<HTMLDivElement>(testimonials.length);

  return (
    <section
      id="testimonials"
      className="relative overflow-hidden bg-black py-20"
    >
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="bg-primary/10 absolute top-1/2 left-1/2 size-96 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-90 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <FadeIn delay={0}>
          <div className="mb-12 text-center sm:mb-16">
            <div className="border-primary/30 bg-primary/10 mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-2">
              <HiOutlineChatBubbleLeftRight
                className="text-primary size-4"
                aria-hidden="true"
              />
              <span className="text-primary text-sm font-medium tracking-wider">
                Testimonials
              </span>
            </div>

            <h2 className="mx-auto mb-4 font-normal text-white">
              Trusted by forward-thinking teams
            </h2>

            <p className="mx-auto max-w-xl text-lg text-white/60">
              Empowering clients with high-quality AI & data solutions
            </p>
          </div>
        </FadeIn>

        {/* Carousel */}
        <FadeIn delay={100}>
          <div
            role="region"
            aria-roledescription="carousel"
            aria-label="Client testimonials"
          >
            <div
              ref={carouselRef}
              className="hide-scrollbar snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
              tabIndex={0}
              aria-label="Testimonials list, scroll horizontally"
            >
              <ul className="flex">
                {testimonials.map((testimonial, index) => (
                  <li
                    key={testimonial.id}
                    data-carousel-item=""
                    aria-roledescription="slide"
                    aria-label={`${index + 1} of ${testimonials.length}`}
                    className="w-full shrink-0 snap-start sm:px-4"
                  >
                    <figure className="mx-auto max-w-4xl">
                      <div className="flex flex-col items-stretch gap-6 md:flex-row">
                        {/* Image */}
                        <div className="relative w-full md:w-1/3">
                          <div className="relative h-64 overflow-hidden rounded-xl sm:h-72">
                            <Image
                              src={testimonial.image}
                              alt={`${testimonial.name} — ${testimonial.role}`}
                              fill
                              className="object-cover grayscale transition-all duration-500 hover:grayscale-0"
                              sizes="(max-width: 768px) 100vw, 300px"
                            />

                            {/* Stat badge */}
                            {testimonialStats[index] && (
                              <div className="absolute right-4 bottom-4 left-4">
                                <div className="rounded-xl bg-black/60 p-4 shadow-lg backdrop-blur-sm">
                                  <div className="text-primary mb-1 text-2xl font-semibold">
                                    {testimonialStats[index].value}
                                  </div>
                                  <div className="text-sm font-semibold text-gray-100">
                                    {testimonialStats[index].label}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-1 flex-col justify-between md:py-4">
                          <blockquote className="mb-6">
                            <FaQuoteLeft
                              className="text-primary mb-4 size-7 opacity-50"
                              aria-hidden="true"
                            />
                            <p className="text-lg leading-relaxed text-white md:text-xl">
                              &ldquo;{testimonial.quote}&rdquo;
                            </p>
                          </blockquote>

                          <figcaption className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <div className="mb-1 font-medium text-white">
                                {testimonial.name}
                              </div>
                              <div className="text-sm text-white/60">
                                {testimonial.role}, {testimonial.company}
                              </div>
                            </div>
                            <div
                              className="flex gap-1"
                              role="img"
                              aria-label={`Rated ${testimonial.rating} out of 5`}
                            >
                              {Array.from({ length: testimonial.rating }).map(
                                (_, i) => (
                                  <HiStar
                                    key={i}
                                    className="fill-primary text-primary size-4"
                                    aria-hidden="true"
                                  />
                                ),
                              )}
                            </div>
                          </figcaption>
                        </div>
                      </div>
                    </figure>
                  </li>
                ))}
              </ul>
            </div>

            <CarouselControls
              label="testimonials"
              count={pageCount}
              index={carouselIndex}
              onSelect={scrollToIndex}
              onPrev={() => prev(true)}
              onNext={() => next(true)}
            />
          </div>
        </FadeIn>
      </div>
    </section>
  );
};

export default Testimonials;
