"use client";

/*
 * Dropdown styled like the form fields. Works like a native select: arrow keys, Home/End, Enter,
 * Space, Escape and first-letter search. The value is posted through a hidden input.
 */
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

export default function Dropdown({
  id,
  name,
  options,
  required,
  errorId,
  className,
  onChange,
}: {
  id: string;
  name: string;
  options: string[];
  required?: boolean;
  /** Id of the error message, when there is one. */
  errorId?: string;
  className: string;
  onChange: (name: string) => void;
}) {
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!open) return;
    listRef.current?.scrollIntoView({ block: "nearest" });
    const closeOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  function show() {
    setActive(Math.max(0, options.indexOf(value)));
    setOpen(true);
  }

  function choose(option: string) {
    // Choosing the current answer again clears an optional field.
    setValue(!required && option === value ? "" : option);
    setOpen(false);
    onChange(name);
  }

  function onKeyDown(event: KeyboardEvent) {
    const { key } = event;
    if (key === "Tab") return setOpen(false);
    if (key === "Escape") {
      if (!open) return;
      event.stopPropagation(); // close only the list, not the whole form panel
      return setOpen(false);
    }
    const last = options.length - 1;
    const match = key.length === 1 && key !== " " ? options.findIndex((option) => option.toLowerCase().startsWith(key.toLowerCase())) : -1;
    if (!["ArrowDown", "ArrowUp", "Home", "End", "Enter", " "].includes(key) && match < 0) return;
    if (event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    if (!open) {
      show();
      if (match >= 0) setActive(match);
    } else if (key === "ArrowDown") setActive(Math.min(last, active + 1));
    else if (key === "ArrowUp") setActive(Math.max(0, active - 1));
    else if (key === "Home") setActive(0);
    else if (key === "End") setActive(last);
    else if (match >= 0) setActive(match);
    else choose(options[active]);
  }

  return (
    <div ref={rootRef} className="relative">
      <input type="hidden" name={name} value={value} />
      <button
        type="button"
        id={id}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-option-${active}` : undefined}
        aria-required={required || undefined}
        aria-invalid={errorId ? true : undefined}
        aria-describedby={errorId}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
        className={`${className} flex cursor-pointer items-center justify-between gap-3 text-left aria-expanded:border-[#404c4b] ${value ? "" : "text-[#5f6a69]"}`}
        style={{ fontVariationSettings: '"wdth" 100' }}
      >
        <span className="truncate">{value || "Select one"}</span>
        <svg aria-hidden="true" viewBox="0 0 16 16" className={`size-4 shrink-0 text-[#404c4b] transition-transform duration-200 ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 6l5 5 5-5" />
        </svg>
      </button>
      <ul
        ref={listRef}
        id={`${id}-list`}
        role="listbox"
        aria-labelledby={`${id}-label`}
        className={`absolute inset-x-0 top-full z-20 mt-2 scroll-mb-4 origin-top rounded-lg border border-[#d9d9d9] bg-white p-1.5 shadow-[0_12px_32px_#30393829] transition-[opacity,scale,visibility] duration-150 ${open ? "visible scale-100 opacity-100" : "invisible scale-[.98] opacity-0"}`}
      >
        {options.map((option, index) => (
          <li
            key={option}
            id={`${id}-option-${index}`}
            role="option"
            aria-selected={option === value}
            onMouseDown={(event) => event.preventDefault()} // keep focus on the button
            onMouseMove={() => index !== active && setActive(index)}
            onClick={() => choose(option)}
            className={`flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-md px-3 font-instrument text-base leading-[22px] tracking-[-.43px] text-[#303938] ${index === active ? "bg-glow-yellow/35" : ""} ${option === value ? "font-semibold" : ""}`}
          >
            {option}
            {option === value && (
              <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 8.5l3.2 3.2L13 5" />
              </svg>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
