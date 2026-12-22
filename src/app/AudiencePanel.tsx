"use client";

/*
 * "Request an audience" form. Opens from the Request access link and slides in from the right,
 * over a white veil on the page, as in the Figma screen. Entries go to the
 * "Request Access" tab of the same Google Sheet through /api/audience.
 */
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { isValidContact } from "./contact";

type Status = "idle" | "loading" | "success" | "error";
type FieldName = "name" | "contact" | "role" | "consent";
type Errors = Partial<Record<FieldName, string>>;

const labelClass = "font-brand text-base font-bold leading-[22px] tracking-[-.43px] text-[#404c4b]";
const inputClass =
  "w-full min-w-0 rounded-lg border border-[#8a9493] bg-[#f8f6ef] px-3 font-instrument text-base leading-[22px] tracking-[-.43px] text-[#303938] placeholder:text-[#5f6a69] focus-visible:outline-[#505f5e] aria-invalid:border-[#a3341f]";
const lineClass = `${inputClass} min-h-12`;
const inputStyle = { fontVariationSettings: '"wdth" 100' };

function validate(data: Record<string, FormDataEntryValue>): Errors {
  const errors: Errors = {};
  if (!String(data.name ?? "").trim()) errors.name = "Please enter your name.";
  if (!isValidContact(String(data.contact ?? ""))) errors.contact = "Please enter a valid email or phone number.";
  if (!data.role) errors.role = "Please choose an option.";
  if (!data.consent) errors.consent = "Please tick the box to continue.";
  return errors;
}

function FieldError({ name, errors }: { name: FieldName; errors: Errors }) {
  if (!errors[name]) return null;
  return (
    <p id={`audience-${name}-error`} role="alert" className="font-brand text-sm font-medium leading-snug text-[#a3341f]">
      {errors[name]}
    </p>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-y-2.5">
      <label htmlFor={`audience-${id}`} className={labelClass}>{label}</label>
      {children}
    </div>
  );
}

function Select({ name, options, errors }: { name: "role" | "ai"; options: string[]; errors?: Errors }) {
  const invalid = name === "role" && !!errors?.role;
  return (
    <div className="relative">
      <select
        id={`audience-${name}`}
        name={name}
        defaultValue=""
        aria-required={name === "role" || undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? "audience-role-error" : undefined}
        className={`${lineClass} cursor-pointer appearance-none pr-10 has-[option[value='']:checked]:text-[#5f6a69]`}
        style={inputStyle}
      >
        <option value="">Select one</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
      <svg aria-hidden="true" viewBox="0 0 16 16" className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-[#404c4b]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 6l5 5 5-5" />
      </svg>
    </div>
  );
}

export default function AudiencePanel({
  open,
  onClose,
  onOpenPrivacy,
}: {
  open: boolean;
  onClose: () => void;
  onOpenPrivacy: () => void;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const firstField = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const focusTimer = window.setTimeout(() => firstField.current?.focus(), 50);
    const onKey = (event: KeyboardEvent) => {
      // While the privacy box is on top, Escape closes only that box.
      if (event.key === "Escape" && !document.querySelector("dialog[open]")) onClose();
    };
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Phone keyboards cover the page without resizing it, so add that much room below the button.
    const viewport = window.visualViewport;
    const fitKeyboard = () => {
      if (!viewport) return;
      const covered = Math.max(0, window.innerHeight - viewport.height * viewport.scale);
      panelRef.current?.style.setProperty("--keyboard", `${Math.round(covered)}px`);
    };
    fitKeyboard();
    viewport?.addEventListener("resize", fitKeyboard);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKey);
      viewport?.removeEventListener("resize", fitKeyboard);
      document.body.style.overflow = overflow;
    };
  }, [open, onClose]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "loading") return;
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const found = validate(data);
    setErrors(found);
    const firstInvalid = Object.keys(found)[0];
    if (firstInvalid) {
      form.querySelector<HTMLElement>(`#audience-${firstInvalid}`)?.focus();
      return;
    }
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

  function edit(event: FormEvent<HTMLFormElement>) {
    const { name } = event.target as HTMLInputElement;
    if (name in errors) setErrors((current) => ({ ...current, [name]: undefined }));
    if (status === "success" || status === "error") setStatus("idle");
  }

  const invalidProps = (name: FieldName) => ({
    "aria-required": true,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `audience-${name}-error` : undefined,
  });

  return (
    <div className={`fixed inset-x-0 top-0 z-50 h-dvh ${open ? "" : "pointer-events-none"}`} aria-hidden={!open} inert={!open}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-[#dadad7]/55 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Request an audience"
        className={`absolute inset-y-0 right-0 flex w-full flex-col overflow-y-auto overscroll-contain bg-white transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] lg:w-[34.8%] lg:min-w-[440px] ${open ? "translate-x-0" : "translate-x-full"}`}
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
          onChange={edit}
          noValidate
          className="flex min-h-full shrink-0 flex-col px-6 pt-16 pb-[calc(40px+env(safe-area-inset-bottom)+var(--keyboard,0px))] lg:px-[45px] lg:pt-[clamp(32px,6dvh,66px)]"
        >
          <div className="flex flex-col gap-y-[clamp(20px,3dvh,32px)]">
            <Field id="name" label="Your name*">
              <input ref={firstField} id="audience-name" name="name" maxLength={200} autoComplete="name" placeholder="Full name" className={lineClass} style={inputStyle} {...invalidProps("name")} />
              <FieldError name="name" errors={errors} />
            </Field>
            <Field id="contact" label="Email or phone number*">
              <input id="audience-contact" name="contact" maxLength={254} autoComplete="email" autoCapitalize="none" placeholder="name@email.com or (555) 555-5555" className={lineClass} style={inputStyle} {...invalidProps("contact")} />
              <FieldError name="contact" errors={errors} />
            </Field>
            <Field id="role" label="I am a...*">
              <Select name="role" options={["Broker", "Agent", "Investor", "Other"]} errors={errors} />
              <FieldError name="role" errors={errors} />
            </Field>
            <Field id="company" label="Brokerage or company">
              <input id="audience-company" name="company" maxLength={200} autoComplete="organization" className={lineClass} style={inputStyle} />
            </Field>
            <Field id="struggle" label="What is your biggest struggle right now?">
              <textarea id="audience-struggle" name="struggle" maxLength={2000} placeholder="Example: following up with leads" className={`${inputClass} h-24 resize-none py-3`} style={inputStyle} />
            </Field>
            <Field id="software" label="Which software do you use today?">
              <input id="audience-software" name="software" maxLength={500} placeholder="Example: CRM, MLS, spreadsheets" className={lineClass} style={inputStyle} />
            </Field>
            <Field id="ai" label="Do you use AI in your work?">
              <Select name="ai" options={["Daily", "Sometimes", "Not yet"]} />
            </Field>

            {/* Spam trap: people never see this field, so only bots fill it in. */}
            <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
              <input name="hp_note" tabIndex={-1} autoComplete="off" />
            </div>

            <div>
              <div className="flex items-start gap-1">
                <label className="-ml-2.5 grid size-11 shrink-0 cursor-pointer place-items-center">
                  <input
                    id="audience-consent"
                    name="consent"
                    type="checkbox"
                    value="yes"
                    className="size-6 cursor-pointer accent-[#383e3d] focus-visible:outline-[#505f5e]"
                    {...invalidProps("consent")}
                  />
                </label>
                <p className="py-[11px] font-brand text-base font-medium leading-[22px] tracking-[-.43px] text-[#303938]">
                  <label htmlFor="audience-consent" className="cursor-pointer">I agree ReDryv LLC may contact me about ReDryv.</label>{" "}
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={onOpenPrivacy}
                    className="relative cursor-pointer rounded-sm font-bold whitespace-nowrap underline underline-offset-2 before:absolute before:-inset-x-2 before:-inset-y-[11px] focus-visible:outline-[#505f5e]"
                  >
                    Privacy notice
                  </button>
                </p>
              </div>
              <FieldError name="consent" errors={errors} />
            </div>
          </div>

          <div className="mt-auto pt-6">
            <button
              type="submit"
              disabled={status === "loading"}
              aria-busy={status === "loading"}
              className={`grid min-h-[clamp(48px,5.7dvh,62px)] w-full cursor-pointer place-items-center rounded-lg border border-[#eee] bg-[#383e3d] px-3 font-brand text-base font-bold leading-[22px] tracking-[-.43px] hover:text-glow-yellow focus-visible:text-glow-yellow focus-visible:outline-[#383e3d] disabled:cursor-progress ${status === "success" ? "text-glow-yellow" : "text-[#f8f6ef]"}`}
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
                ? "Received. We'll be in touch soon."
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
