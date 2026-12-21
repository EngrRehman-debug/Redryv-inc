"use client";

/*
 * Chat button placeholder, bottom-right. When NEXT_PUBLIC_WHATSAPP_NUMBER is set
 * (digits with country code, e.g. 15125550123) it opens a WhatsApp chat. Until then it
 * opens a small card saying chat is coming, with a link to the "Request an audience" form.
 */
import { useEffect, useRef, useState } from "react";

const whatsappNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");

function ChatIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4H6.5A2.5 2.5 0 0 1 4 13.5z" />
      <path d="M8.5 9.5h.01M12 9.5h.01M15.5 9.5h.01" strokeWidth="2.4" />
    </svg>
  );
}

const buttonClass =
  "grid size-14 cursor-pointer place-items-center rounded-full border border-[#eee] bg-[#383e3d] text-glow-yellow shadow-[0_8px_24px_rgba(48,57,56,.25)] transition-transform duration-200 hover:scale-105 focus-visible:outline-[#383e3d]";

export default function ChatButton({ onRequestAudience }: { onRequestAudience: () => void }) {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    const onPointer = (event: globalThis.PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  if (whatsappNumber) {
    return (
      <a
        href={`https://wa.me/${whatsappNumber}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        className={`fixed right-5 bottom-5 z-40 lg:right-[42px] lg:bottom-6 ${buttonClass}`}
      >
        <ChatIcon />
      </a>
    );
  }

  return (
    <div ref={wrapper} className="fixed right-5 bottom-5 z-40 flex flex-col items-end gap-3 lg:right-[42px] lg:bottom-6">
      <div
        id="chat-card"
        role="dialog"
        aria-label="Chat"
        inert={!open}
        className={`w-[min(300px,calc(100vw-40px))] origin-bottom-right rounded-lg border border-[#d9d9d9] bg-white p-5 font-brand shadow-[0_12px_32px_rgba(48,57,56,.18)] transition-[opacity,scale] duration-200 ${open ? "scale-100 opacity-100" : "pointer-events-none scale-95 opacity-0"}`}
      >
        <p className="text-base font-bold leading-[22px] tracking-[-.43px] text-[#404c4b]">Questions? Ask us anything.</p>
        <p className="mt-2 text-sm font-medium leading-snug tracking-[-.035em] text-[#727e7e]">
          Live chat is coming soon. Until then, leave your details and we&apos;ll reach out.
        </p>
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            onRequestAudience();
          }}
          className="mt-4 grid min-h-11 w-full cursor-pointer place-items-center rounded-lg border border-[#eee] bg-[#383e3d] px-3 text-base font-bold leading-[22px] tracking-[-.43px] text-[#727e7e] hover:text-glow-yellow focus-visible:text-glow-yellow focus-visible:outline-[#383e3d]"
        >
          Request an audience
        </button>
      </div>
      <button
        type="button"
        aria-label={open ? "Close chat" : "Open chat"}
        aria-expanded={open}
        aria-controls="chat-card"
        onClick={() => setOpen((value) => !value)}
        className={buttonClass}
      >
        {open ? (
          <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d="M3 3l10 10M13 3L3 13" />
          </svg>
        ) : (
          <ChatIcon />
        )}
      </button>
    </div>
  );
}
