import Link from "next/link";
import {
  HiArrowLeft,
  HiSparkles,
} from "react-icons/hi";
import AuthModalButton from "@/components/auth/AuthModalButton";
import Reveal from "@/components/ui/Reveal";
import { PLACEMENT_SECTION_ID } from "@/constants/routes";
import { placementLinks } from "@/constants/landing";

export default function PlacementTestSection() {
  return (
    <section
      id={PLACEMENT_SECTION_ID}
      tabIndex={-1}
      aria-labelledby="placement-heading"
      className="scroll-mt-24 bg-background px-4 py-16 outline-none sm:px-6 lg:py-10"
    >
      <Reveal className="bg-landing-gradient relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] px-6 py-14 shadow-[var(--shadow-brand-md)] sm:px-10 lg:px-16 lg:py-20 dark:border dark:border-white/10">
        <div
          className="pointer-events-none absolute -start-20 -top-24 size-72 rounded-full border border-white/10 bg-brand-accent/10 blur-sm"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-44 -end-24 size-80 rounded-full border-[3rem] border-white/5"
          aria-hidden="true"
        />
        <HiSparkles
          className="pointer-events-none absolute end-12 top-10 hidden size-16 rotate-12 text-brand-accent/35 sm:block"
          aria-hidden="true"
        />

        <div className="relative grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-accent/35 bg-brand-accent/10 px-4 py-2 text-sm font-bold text-landing-highlight">
              <HiSparkles aria-hidden="true" />
              نقطه شروع مسیر شما
            </span>
            <h2
              id="placement-heading"
              className="mt-6 text-4xl font-black leading-tight sm:text-5xl"
            >
              آزمون تعیین سطح
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-8 text-landing-inverse-muted sm:text-lg">
              آزمون تعیین سطح کمک می‌کند دانش فعلی شما را بهتر بشناسیم و مسیر
              یادگیری مناسب‌تری بسازیم؛ مسیری که نه بیش از حد ساده باشد و نه شما
              را سردرگم کند.
            </p>
            <AuthModalButton
              intent="placement"
              className="mt-8 min-h-12 px-7 text-base"
            >
              <span className="flex items-center gap-2">
                همین حالا شروع کنید
                <HiArrowLeft className="size-5" aria-hidden="true" />
              </span>
            </AuthModalButton>
          </div>
          {/* Fixed heights rather than min-heights: a label that wraps to two
              lines no longer makes its card taller than its neighbour. The
              middle column is wider and the IELTS card taller, without a
              scale transform, so its text stays sharp. */}
          <div className="grid grid-cols-[1fr_1.2fr_1fr] items-center gap-3 sm:gap-5">
            {placementLinks.map(({ icon: Icon, text, href, featured }) => (
              <Link
                key={text}
                href={href}
                className={`group flex min-w-0 flex-col items-center justify-center rounded-2xl border p-3 text-center backdrop-blur-sm hover:-translate-y-1 hover:bg-white/[0.12] sm:p-4 ${
                  featured
                    ? "h-44 gap-3 border-brand-accent/60 bg-white/[0.11] shadow-(--shadow-brand-md) hover:border-brand-accent sm:h-52 sm:gap-4"
                    : "h-36 gap-3 border-white/10 bg-white/[0.06] hover:border-brand-accent/60 sm:h-40"
                }`}
              >
                <span
                  className={`grid shrink-0 place-items-center rounded-2xl bg-brand-accent text-brand-primary transition-transform group-hover:scale-105 ${
                    featured ? "size-14 sm:size-16" : "size-11 sm:size-12"
                  }`}
                >
                  <Icon className={featured ? "size-7 sm:size-8" : "size-5 sm:size-6"} aria-hidden="true" />
                </span>
                {/* Side labels reserve two lines, so both icons sit at the same height. */}
                <span
                  className={`grid place-items-center font-bold text-white ${
                    featured ? "text-base sm:text-xl" : "min-h-12 text-sm leading-6"
                  }`}
                >
                  {text}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
