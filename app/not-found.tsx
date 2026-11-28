import type { Metadata } from "next";
import Link from "next/link";
import { LuBrain } from "react-icons/lu";
import RadialGradientBackground from "@/components/backgrounds/RadialGradientBackground";

// Next.js adds <meta name="robots" content="noindex"> to not-found pages.
export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="relative flex min-h-svh items-center justify-center overflow-hidden bg-black px-4 py-20"
    >
      <RadialGradientBackground variant="about" />

      <div className="relative z-10 mx-auto max-w-xl text-center">
        <LuBrain
          className="text-primary mx-auto mb-6 size-10"
          aria-hidden="true"
        />
        <p className="text-primary mb-4 font-mono text-sm tracking-widest uppercase">
          Error 404
        </p>
        <h1 className="mb-6 font-normal text-white">Page not found</h1>
        <p className="mb-10 text-lg text-white/70">
          The page you&apos;re looking for doesn&apos;t exist or has moved.
        </p>
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="rounded-full border border-white bg-white px-7 py-3.5 text-base font-medium text-[#212121] transition-colors duration-300 hover:bg-gray-100"
          >
            Back to home
          </Link>
          <Link
            href="/#contact"
            className="rounded-full border border-white/30 px-7 py-3.5 text-base font-medium text-white transition-colors duration-300 hover:bg-white/10"
          >
            Contact me
          </Link>
        </div>
      </div>
    </main>
  );
}
