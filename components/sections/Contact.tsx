"use client";

import Link from "next/link";
import { HiOutlineChatBubbleLeftRight } from "react-icons/hi2";
import { FaGithub, FaLinkedinIn, FaXTwitter } from "react-icons/fa6";
import { PERSONAL_INFO, SOCIAL_LINKS } from "@/utils/constants";
import FadeIn from "../animations/FadeIn";
import ContactForm from "../ui/ContactForm";
import { HiOutlineMail } from "react-icons/hi";
import { LuMapPinned } from "react-icons/lu";

const socialLinks = [
  { icon: FaGithub, href: SOCIAL_LINKS.github, label: "GitHub" },
  { icon: FaLinkedinIn, href: SOCIAL_LINKS.linkedin, label: "LinkedIn" },
  { icon: FaXTwitter, href: SOCIAL_LINKS.twitter, label: "X / Twitter" },
];

const Contact = () => {
  return (
    <section id="contact" className="relative overflow-hidden bg-black py-20">
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="bg-primary/20 absolute top-1/4 left-1/4 size-96 rounded-full opacity-30 blur-3xl" />
        <div className="bg-primary/20 absolute right-1/4 bottom-1/4 size-96 rounded-full opacity-30 blur-3xl" />
        <div className="bg-primary/10 absolute top-1/2 left-1/2 size-96 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-30 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeIn delay={0}>
          <div className="mb-12 text-center sm:mb-16">
            <div className="bg-primary/10 border-primary/30 mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-2">
              <HiOutlineChatBubbleLeftRight
                className="text-primary size-4"
                aria-hidden="true"
              />
              <span className="text-primary text-sm font-medium tracking-wider">
                Get In Touch
              </span>
            </div>

            <h2 className="mb-4 font-normal text-white">
              Let&apos;s Work Together
            </h2>

            <p className="mx-auto max-w-2xl text-lg text-white/60">
              Have an AI project in mind? Let&apos;s discuss how we can build
              it.
            </p>
          </div>
        </FadeIn>

        <div className="grid gap-10 md:grid-cols-2 lg:gap-12">
          {/* Form */}
          <FadeIn delay={100}>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 sm:p-8">
              <ContactForm />
            </div>
          </FadeIn>

          {/* Contact Info */}
          <FadeIn delay={200}>
            <div className="space-y-8">
              <div>
                <h3 className="mb-4 text-2xl tracking-wide text-white">
                  Let&apos;s Connect
                </h3>
                <p className="leading-relaxed text-white/60">
                  I&apos;m always open to discussing new AI/ML projects,
                  research collaborations, or data engineering challenges.
                </p>
              </div>

              <div className="space-y-4">
                {/* Email */}
                <div className="group hover:border-primary/30 relative rounded-2xl border border-white/10 bg-white/5 p-6 transition-all duration-300">
                  <div className="flex items-start gap-4">
                    <div className="from-primary/20 to-primary/20 border-primary/30 rounded-xl border bg-linear-to-br p-3">
                      <HiOutlineMail
                        className="text-primary size-6"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="mb-1 text-sm text-white/60">Email</p>
                      <Link
                        href={`mailto:${PERSONAL_INFO.email}`}
                        className="inline-block py-1 font-medium break-all text-white transition-colors hover:text-[#A8FF8D]"
                      >
                        {PERSONAL_INFO.email}
                      </Link>
                    </div>
                  </div>
                  <div className="from-primary/0 to-primary/0 group-hover:from-primary/5 group-hover:to-primary/5 pointer-events-none absolute inset-0 rounded-2xl bg-linear-to-br transition-all duration-300" />
                </div>

                {/* Location */}
                <div className="group hover:border-primary/30 relative rounded-2xl border border-white/10 bg-white/5 p-6 transition-all duration-300">
                  <div className="flex items-start gap-4">
                    <div className="from-primary/20 to-primary/20 border-primary/30 rounded-xl border bg-linear-to-br p-3">
                      <LuMapPinned
                        className="text-primary size-6"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="mb-1 text-sm text-white/60">Location</p>
                      <p className="font-medium text-white">
                        {PERSONAL_INFO.location}
                      </p>
                    </div>
                  </div>
                  <div className="from-primary/0 to-primary/0 group-hover:from-primary/5 group-hover:to-primary/5 pointer-events-none absolute inset-0 rounded-2xl bg-linear-to-br transition-all duration-300" />
                </div>
              </div>

              {/* Social */}
              <div>
                <p className="mb-4 text-sm text-white/60">Connect with me</p>
                <div className="flex gap-4">
                  {socialLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.label}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={item.label}
                        className="hover:border-primary/50 group rounded-xl border border-white/10 bg-white/5 p-4 transition-all duration-300 hover:scale-110 hover:bg-white/10"
                      >
                        <Icon
                          className="group-hover:text-primary size-6 text-white/60 transition-colors"
                          aria-hidden="true"
                        />
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
};

export default Contact;
