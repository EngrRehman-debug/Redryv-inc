/* 404 page in the look of the landing page: same logo, glow, headline type and button. */
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found | ReDryv",
  description: "This page does not exist.",
  alternates: { canonical: null },
  robots: { index: false },
};

export default function NotFound() {
  return (
    <div className="relative isolate grid min-h-dvh place-items-center overflow-hidden bg-white px-6 py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 origin-bottom bg-[linear-gradient(to_top,#fbd061d9_0%,#fbd06168_28%,#fbd06100_53%)] motion-safe:animate-[glow-breathe_8s_ease-in-out_infinite]"
      />

      <Link
        href="/"
        className="absolute top-[clamp(16px,2.33dvh,24px)] left-6 rounded-sm focus-visible:outline-[#505f5e] lg:left-[42px]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/677c87a19b131101.svg" width={61.1051} height={65.2495} alt="ReDryv home" />
      </Link>

      <main className="flex flex-col items-center gap-y-[clamp(24px,5dvh,44px)] text-center">
        <h1 className="font-brand font-medium text-[clamp(40px,min(11vw,8.2dvh),84px)] leading-[.93] tracking-[-.06em] text-[#303938] lg:text-[clamp(40px,min(5.56vw,8.2dvh),84px)]">
          page not found
        </h1>
        <Link
          href="/"
          className="grid min-h-11 place-items-center rounded-lg border border-[#eee] bg-[#383e3d] px-8 font-brand text-base font-bold leading-[22px] tracking-[-.43px] whitespace-nowrap text-[#f8f6ef] hover:text-glow-yellow focus-visible:text-glow-yellow focus-visible:outline-[#383e3d]"
        >
          Step back into light
        </Link>
      </main>
    </div>
  );
}
