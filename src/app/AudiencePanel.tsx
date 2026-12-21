"use client";

/*
 * "Request an audience" form. Opens from the Explore link and slides in from the right,
 * over a white veil on the page, as in the Figma screen. Entries go to the
 * "Audience Requests" tab of the same Google Sheet through /api/audience.
 */
import { useEffect, useRef, useState, type FormEvent } from "react";

type Status = "idle" | "loading" | "success" | "error";

const fields = [
  { name: "struggle", label: "What do you struggle with as a Real-Estate Broker", placeholder: "I struggle with following up with prospects", multiline: true },
  { name: "software", label: "Do you use any software's to make your work easier?", placeholder: "I use Claude and ChatGPT" },
  { name: "ai", label: "Are you using AI in your practice in any way?", placeholder: "Yes I use it all the time" },
] as const;

const labelClass = "font-brand text-base font-bold leading-[22px] tracking-[-.43px] text-[#404c4b]";
const inputClass =
  "w-full min-w-0 rounded-lg border border-[#d9d9d9] bg-[#f8f6ef] font-instrument text-base leading-[22px] tracking-[-.43px] text-[#303938] placeholder:text-[#969f9e] focus-visible:outline-[#505f5e]";

export default function AudiencePanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [status, setStatus] = useState<Status>("idle");
  const firstField = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!open) return;
    const focusTimer = window.setTimeout(() => firstField.current?.focus(), 50);
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open, onClose]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "loading") return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setStatus("loading");
    try {
      const res = await fetch("/api/audience", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("success");
      formRef.current?.reset();
    } catch {
      setStatus("error");
    }
  }

  const resetStatus = () => status !== "loading" && status !== "idle" && setStatus("idle");

  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open} inert={!open}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-[#dadad7]/55 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Request an audience"
        className={`absolute inset-y-0 right-0 flex w-full flex-col overflow-y-auto bg-white transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] lg:w-[34.8%] lg:min-w-[440px] ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 grid size-11 cursor-pointer place-items-center rounded-sm text-[#404c4b] focus-visible:outline-[#505f5e] lg:hidden"
        >
          <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="M3 3l10 10M13 3L3 13" />
          </svg>
        </button>

        <form
          ref={formRef}
          onSubmit={submit}
          onChange={resetStatus}
          className="flex min-h-full flex-col px-6 pt-[clamp(64px,6.6dvh,72px)] pb-[clamp(32px,10.5dvh,115px)] lg:px-[45px] lg:pt-[clamp(32px,6dvh,66px)]"
        >
          <div className="flex flex-col gap-y-[clamp(28px,6dvh,65px)]">
            <div className="flex flex-col gap-y-[clamp(12px,2.4dvh,26px)]">
              <label htmlFor="audience-contact" className={labelClass}>Where can we contact you?*</label>
              <input
                ref={firstField}
                id="audience-contact"
                name="contact"
                required
                maxLength={254}
                autoComplete="email"
                placeholder="Enter your Email or Phone Number"
                className={`${inputClass} min-h-[clamp(48px,5.9dvh,64px)] px-6`}
                style={{ fontVariationSettings: '"wdth" 100' }}
              />
            </div>
            {fields.map((field) => (
              <div key={field.name} className="flex flex-col gap-y-[clamp(12px,2.4dvh,26px)]">
                <label htmlFor={`audience-${field.name}`} className={labelClass}>{field.label}</label>
                {"multiline" in field ? (
                  <textarea
                    id={`audience-${field.name}`}
                    name={field.name}
                    maxLength={2000}
                    placeholder={field.placeholder}
                    className={`${inputClass} h-[clamp(96px,14dvh,152px)] resize-none px-3 py-[clamp(10px,1.6dvh,16px)]`}
                    style={{ fontVariationSettings: '"wdth" 100' }}
                  />
                ) : (
                  <input
                    id={`audience-${field.name}`}
                    name={field.name}
                    maxLength={500}
                    placeholder={field.placeholder}
                    className={`${inputClass} min-h-[clamp(48px,5.9dvh,64px)] px-3`}
                    style={{ fontVariationSettings: '"wdth" 100' }}
                  />
                )}
              </div>
            ))}
          </div>

          <div className="mt-auto pt-[clamp(32px,8dvh,112px)]">
            <button
              type="submit"
              disabled={status === "loading"}
              aria-busy={status === "loading"}
              className={`grid min-h-[clamp(48px,5.7dvh,62px)] w-full cursor-pointer place-items-center rounded-lg border border-[#eee] bg-[#383e3d] px-3 font-brand text-base font-bold leading-[22px] tracking-[-.43px] hover:text-glow-yellow focus-visible:text-glow-yellow focus-visible:outline-[#383e3d] disabled:cursor-progress ${status === "success" ? "text-glow-yellow" : "text-[#727e7e]"}`}
            >
              <span className={`col-start-1 row-start-1 transition-opacity duration-200 ${status === "idle" || status === "error" ? "opacity-100" : "invisible opacity-0"}`}>
                Request an audience
              </span>
              <span aria-hidden="true" className={`col-start-1 row-start-1 flex items-center gap-2 transition-opacity duration-200 ${status === "loading" ? "opacity-100" : "invisible opacity-0"}`}>
                <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Sending
              </span>
              <span aria-hidden="true" className={`col-start-1 row-start-1 flex items-center gap-1.5 transition-opacity duration-200 ${status === "success" ? "opacity-100" : "invisible opacity-0"}`}>
                <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 8.5l3.2 3.2L13 5" />
                </svg>
                Request received
              </span>
            </button>
            <p role="status" className="font-brand text-sm text-[#303938] [&:not(:empty)]:mt-3">
              {status === "success"
                ? "Thank you. We'll be in touch soon."
                : status === "error"
                  ? "Something went wrong. Please try again."
                  : ""}
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
