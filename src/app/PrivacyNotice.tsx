"use client";

/*
 * Privacy notice box. Opened from the form checkbox, the line under the email box and the footer.
 * A native modal <dialog> keeps focus inside, closes on Escape and returns focus to the link.
 */
import { useEffect, useRef } from "react";

export default function PrivacyNotice({
  open,
  overPanel,
  onClose,
}: {
  open: boolean;
  /** Centre the box over the right-hand form panel instead of the page (web only). */
  overPanel: boolean;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="privacy-title"
      onClose={onClose}
      // The content fills the dialog, so a click on the dialog itself is a click outside the box.
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className={`m-auto max-h-[calc(100dvh-48px)] w-[calc(100%-48px)] max-w-[400px] overflow-hidden rounded-lg border border-[#d9d9d9] bg-white font-brand text-[#303938] shadow-[0_16px_48px_#30393833] backdrop:bg-[#303938]/35 ${overPanel ? "lg:mr-[calc((max(34.8vw,440px)-400px)/2)]" : ""}`}
    >
      <div className="flex max-h-[calc(100dvh-50px)] flex-col">
        <div className="flex shrink-0 items-center justify-between gap-4 pt-3 pr-3 pl-6">
          <h2 id="privacy-title" className="text-[21px] font-bold leading-none tracking-[-.06em]">Privacy notice</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close privacy notice"
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-sm text-[#404c4b] focus-visible:outline-[#505f5e]"
          >
            <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M3 3l10 10M13 3L3 13" />
            </svg>
          </button>
        </div>
        <div className="min-h-0 space-y-4 overflow-y-auto overscroll-contain px-6 pt-3 pb-6 text-base font-medium leading-snug tracking-[-.035em]">
          <p>
            ReDryv LLC collects your email, phone number and your answers on this form to contact you about ReDryv by email, call or text, and to understand what brokers need. Message and data rates may apply. Reply STOP to any text to opt out. We do not sell your information. Only the ReDryv team and the services that host this site and store form responses can see it. We keep it until you ask us to delete it. To ask, email{" "}
            <a href="mailto:info@redryv.ai" className="underline underline-offset-2">info@redryv.ai</a>.
          </p>
          <p className="text-sm text-[#505f5e]">Last updated: December 2026</p>
        </div>
      </div>
    </dialog>
  );
}
