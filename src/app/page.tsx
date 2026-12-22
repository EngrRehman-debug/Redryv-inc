"use client";

/*
 * Redryv coming-soon page. Ported 1:1 from the Figma Make source "Redryv with hermes"
 * (src/App.tsx): same markup, Tailwind classes, assets, font and animations.
 * Changes: the email form saves to the Google Sheet through /api/subscribe, and the
 * Request access link opens the "Request an audience" form (AudiencePanel).
 */
import { useCallback, useState, type ChangeEvent, type FormEvent, type PointerEvent } from "react";
import AudiencePanel from "./AudiencePanel";
import PrivacyNotice from "./PrivacyNotice";

const assetPathPrefix = "/assets";
// Each phrase gets one second. If the number of phrases changes, update the 13s below and
// the headline keyframes in globals.css.
const phrases = [
  "sell property",
  "manage deals",
  "handle negotiations",
  "make bank",
  "find a buyer",
  "execute",
  "close deals",
  "follow up",
  "identify opportunities",
  "grow your business",
  "manage transactions",
  "create opportunities",
  "manage clients",
];
const hermesAccents = [
  { file: "00db70847a45f155.svg", x: 557.2365, y: 202.5435, width: 91.863, height: 139.842, rotation: -75 },
  { file: "8dd0f0de3d6aab1d.svg", x: 889.2425, y: 210.539, width: 91.863, height: 139.842, rotation: -42.56 },
  { file: "ff4c04c284c21fe0.svg", x: 1035.241, y: 274.5415, width: 91.863, height: 139.842, rotation: -90, flip: true },
  { file: "2544d70fadf2c57b.svg", x: 705.24, y: 147.5415, width: 40.4, height: 83.5298, rotation: -75 },
  { file: "f3959d9d6939ce5e.svg", x: 433.325, y: 1403.325, width: 80.07, height: 121.89, rotation: 0 },
  { file: "2d049f31024aad54.svg", x: 642.426, y: 1437.0265, width: 80.07, height: 121.89, rotation: -8.71 },
];

type Status = "idle" | "loading" | "success" | "error";

function BackgroundArtwork() {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  return (
    <svg
      viewBox="0 0 1266 1800"
      className="absolute bottom-0 left-[-26vw] h-auto w-[min(115vw,82dvh)] translate-y-[52%] opacity-[.14] lg:[--hermes-width:min(83.73vw,122.675dvh)] lg:top-[calc(var(--hermes-width)*-.05687)] lg:bottom-auto lg:left-[calc(var(--hermes-width)*-.27212)] lg:w-(--hermes-width) lg:translate-y-0 lg:opacity-60"
      focusable="false"
    >
      <image
        href={`${assetPathPrefix}/f72a8ce90048dc90.png`}
        width={1266}
        height={1800}
        transform="translate(1266 0) scale(-1 1)"
        opacity={0.54}
        onError={() => setFailed(true)}
      />
      {hermesAccents.map(({ file, x, y, width, height, rotation, flip }) => (
        <image
          key={file}
          href={`${assetPathPrefix}/${file}`}
          x={-width / 2}
          y={-height / 2}
          width={width}
          height={height}
          transform={`translate(${x} ${y}) rotate(${rotation})${flip ? " scale(1 -1)" : ""}`}
          onError={() => setFailed(true)}
        />
      ))}
    </svg>
  );
}

function Headline({ paused, onToggle }: { paused: boolean; onToggle: () => void }) {
  return (
    <div className="relative self-start lg:col-[5/span_5] lg:row-[5/span_2] lg:-mt-2">
      <h1 className="font-brand font-medium text-[clamp(30px,min(7.5vw,8dvh),52px)] leading-[.93] tracking-[-.06em] text-[#303938] lg:text-[clamp(40px,min(5.56vw,8.2dvh),84px)]">
        <span className="sr-only">sell property at the speed of a God.</span>
        <span aria-hidden="true" className="block">
          <span className="mb-[.1em] grid tracking-[-.05em] text-[#727e7e]">
            {phrases.map((phrase, index) => (
              <span
                key={phrase}
                className={`col-start-1 row-start-1 ${
                  index === 0
                    ? paused ? "" : "motion-safe:animate-[headline-first_13s_cubic-bezier(.7,-.4,.4,1.4)_infinite_both]"
                    : paused ? "opacity-0" : "opacity-0 motion-safe:animate-[headline-next_13s_cubic-bezier(.7,-.4,.4,1.4)_infinite_both]"
                }`}
                style={index ? { animationDelay: `${index - 0.5}s` } : undefined}
              >
                {phrase}
              </span>
            ))}
          </span>
          <span>at the <em className="text-glow-yellow" style={{ fontVariationSettings: '"slnt" -12' }}>speed</em> of a God.</span>
        </span>
      </h1>
      <button
        type="button"
        aria-label="Pause headline animation"
        aria-pressed={paused}
        title={paused ? "Play headline animation" : "Pause headline animation"}
        onClick={onToggle}
        className="absolute inset-0 min-h-11 cursor-pointer rounded-sm focus-visible:outline-[#505f5e] motion-reduce:hidden"
      />
    </div>
  );
}

export default function Home() {
  const [email, setEmail] = useState("");
  const [emailPointerFocus, setEmailPointerFocus] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [logoFailed, setLogoFailed] = useState(false);
  const [glowHovered, setGlowHovered] = useState(false);
  const [headlinePaused, setHeadlinePaused] = useState(false);
  const [audienceOpen, setAudienceOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const closeAudience = useCallback(() => setAudienceOpen(false), []);
  const openPrivacy = useCallback(() => setPrivacyOpen(true), []);
  const closePrivacy = useCallback(() => setPrivacyOpen(false), []);

  function trackGlowHover(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
    const { bottom, height } = event.currentTarget.getBoundingClientRect();
    // Use the glow's resting bounds so growing it doesn't move the hover threshold.
    setGlowHovered(bottom - event.clientY <= height * 0.53);
  }

  function editEmail(event: ChangeEvent<HTMLInputElement>) {
    setEmail(event.currentTarget.value);
    if (status !== "loading") setStatus("idle");
  }

  async function submitEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "loading") return;
    setStatus("loading");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("success");
      setEmail("");
    } catch {
      setStatus("error");
    }
  }

  const statusText =
    status === "success"
      ? "You're on the list. We'll be in touch."
      : status === "error"
        ? "Something went wrong. Please try again."
        : "";

  return (
    <div
      data-glow-hovered={glowHovered}
      onPointerMove={trackGlowHover}
      onPointerLeave={() => setGlowHovered(false)}
      onPointerCancel={() => setGlowHovered(false)}
      className="group/page relative isolate flex min-h-dvh flex-col gap-y-[clamp(24px,4dvh,36px)] overflow-hidden bg-white px-6 py-[clamp(16px,2.33dvh,24px)] lg:grid lg:h-dvh lg:min-h-[560px] lg:grid-cols-9 lg:grid-rows-[repeat(12,minmax(0,1fr))] lg:gap-x-6 lg:gap-y-[clamp(12px,2.33dvh,24px)] lg:px-[42px]"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="size-full animate-[glow-reveal_1.35s_ease-out_1.5s_both]">
          <div className="size-full origin-bottom motion-safe:animate-[glow-breathe_8s_ease-in-out_1.5s_infinite]">
            <div className="size-full origin-bottom bg-[linear-gradient(to_top,#fbd061d9_0%,#fbd06168_28%,#fbd06100_53%)] group-data-[glow-hovered=true]/page:saturate-[1.28] motion-safe:transition-[scale,filter] motion-safe:duration-500 motion-safe:group-data-[glow-hovered=true]/page:scale-y-[1.12] [@media(hover:hover)_and_(prefers-reduced-motion:no-preference)]:group-has-[#join-button:hover]/page:scale-y-[1.12] motion-safe:group-has-[#join-button:focus-visible]/page:scale-y-[1.12]" />
          </div>
        </div>
        <BackgroundArtwork />
      </div>

      <header className="flex items-center justify-between lg:contents">
        <div className="lg:col-start-1 lg:row-start-1 lg:self-start">
          {logoFailed ? (
            <span className="font-brand text-xl font-bold text-[#303938]">Redryv</span>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`${assetPathPrefix}/677c87a19b131101.svg`}
              width={61.1051}
              height={65.2495}
              alt="Redryv"
              onError={() => setLogoFailed(true)}
            />
          )}
        </div>
        <a
          href="#request-audience"
          aria-haspopup="dialog"
          aria-expanded={audienceOpen}
          onClick={(event) => {
            event.preventDefault();
            setAudienceOpen(true);
          }}
          className="flex min-h-11 items-center justify-end rounded-sm font-brand text-[21px] font-bold leading-none tracking-[-.06em] whitespace-nowrap text-[#404c4b] hover:underline lg:col-start-9 lg:row-start-1 lg:justify-self-end">
          Request access
        </a>
      </header>

      <main className="flex flex-1 flex-col justify-center gap-y-[clamp(16px,4dvh,32px)] lg:contents">
        <Headline paused={headlinePaused} onToggle={() => setHeadlinePaused((paused) => !paused)} />
        <p className="font-brand text-[21px] font-medium leading-none tracking-[-.06em] text-[#727e7e] lg:col-[6/span_3] lg:row-start-7 lg:self-end">
          Join the real-estate intelligence revolution.
        </p>

        <form onSubmit={submitEmail} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] lg:col-[6/span_4] lg:row-start-9 lg:grid-cols-[minmax(0,1fr)_minmax(max(120px,calc((100%-72px)/4)),auto)] lg:gap-6">
          <label htmlFor="email" className="sr-only">Enter your email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="Enter your email"
            value={email}
            onChange={editEmail}
            onPointerDown={() => setEmailPointerFocus(true)}
            onBlur={() => setEmailPointerFocus(false)}
            className={`min-h-11 min-w-0 rounded-lg border border-[#8a9493] bg-[#f8f6ef] px-6 font-instrument text-base leading-[22px] tracking-[-.43px] text-[#303938] placeholder:text-[#5f6a69] ${emailPointerFocus ? "focus:outline-hidden" : "focus-visible:outline-[#505f5e]"}`}
            style={{ fontVariationSettings: '"wdth" 100' }}
          />
          <button
            id="join-button"
            type="submit"
            disabled={status === "loading"}
            aria-busy={status === "loading"}
            className={`relative grid min-h-11 cursor-pointer place-items-center rounded-lg border border-[#eee] bg-[#383e3d] px-[18.5px] font-brand text-base font-bold leading-[22px] tracking-[-.43px] whitespace-nowrap hover:text-glow-yellow focus-visible:text-glow-yellow focus-visible:outline-[#383e3d] disabled:cursor-progress ${status === "success" ? "text-glow-yellow" : "text-[#f8f6ef]"}`}
          >
            {/* All three labels share one grid cell, so the button never changes size. */}
            <span className={`col-start-1 row-start-1 transition-opacity duration-200 ${status === "idle" || status === "error" ? "opacity-100" : "invisible opacity-0"}`}>
              Step into light
            </span>
            <span
              aria-hidden="true"
              className={`absolute inset-0 flex items-center justify-center gap-2 transition-opacity duration-200 ${status === "loading" ? "opacity-100" : "invisible opacity-0"}`}
            >
              <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              Stepping in
            </span>
            <span
              aria-hidden="true"
              className={`absolute inset-0 flex items-center justify-center gap-1.5 transition-opacity duration-200 ${status === "success" ? "opacity-100" : "invisible opacity-0"}`}
            >
              <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 8.5l3.2 3.2L13 5" />
              </svg>
              You&apos;re in
            </span>
            <span className="sr-only">{status === "loading" ? "Sending" : ""}</span>
          </button>
        </form>
        <div className="font-brand lg:col-[6/span_4] lg:row-start-10">
          <p className="mb-3 text-sm font-medium leading-snug tracking-[-.035em] text-[#303938] lg:mb-1 lg:[@media(min-height:700px)]:mb-2 lg:text-xs lg:leading-tight lg:tracking-[-.06em]">
            By entering your email, you agree ReDryv LLC may contact you about ReDryv.{" "}
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={openPrivacy}
              className="relative cursor-pointer rounded-sm font-bold whitespace-nowrap underline underline-offset-2 before:absolute before:-inset-x-2 before:-inset-y-3 lg:before:-inset-y-1"
            >
              Privacy notice
            </button>
          </p>
          <p className="text-sm font-medium leading-snug tracking-[-.035em] text-[#303938] lg:[@media(min-height:700px)]:max-w-[calc((100%-72px)*.75+48px)] lg:text-xs lg:leading-tight lg:tracking-[-.06em]">
            Deals at the speed of a Greek god. Results may vary. Divinity not included. We are not responsible for sudden commission spikes, explosive business growth, or clients who start calling you Zeus.
          </p>
          <p role="status" className="text-sm text-[#303938] [&:not(:empty)]:mt-1">
            {statusText}
          </p>
        </div>
      </main>

      <footer className="space-y-[clamp(12px,2.72dvh,28px)] font-brand text-base font-medium leading-none tracking-[-.06em] text-[#505f5e] lg:col-[5/span_3] lg:row-start-12 lg:self-end">
        <p className="lg:whitespace-nowrap">ReDryv LLC is located and operated out of Houston, TX.</p>
        <p>
          © 2026
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={openPrivacy}
            className="relative ml-4 cursor-pointer rounded-sm underline-offset-2 before:absolute before:-inset-x-3 before:-inset-y-3.5 hover:underline"
          >
            Privacy
          </button>
        </p>
      </footer>

      <AudiencePanel open={audienceOpen} onClose={closeAudience} onOpenPrivacy={openPrivacy} />
      <PrivacyNotice open={privacyOpen} overPanel={audienceOpen} onClose={closePrivacy} />
    </div>
  );
}
