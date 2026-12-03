import React, { useEffect, useId, useMemo, useRef, useState } from "react";

/* Form kit for every sign-up / sign-in screen. Plain inputs styled with Tailwind (tw- prefix). */

export const genderOptions = [{ name: "Male" }, { name: "Female" }, { name: "Other" }];

const box =
  "tw-block tw-w-full tw-rounded-lg tw-border tw-border-solid tw-border-rule tw-bg-white tw-px-3.5 tw-py-3 tw-text-[0.95rem] tw-text-ink tw-outline-none tw-transition placeholder:tw-text-ink-faint hover:tw-border-[#cfcfc7] focus:tw-border-forest focus:tw-ring-4 focus:tw-ring-forest/10";

const labelCls = "tw-mb-1.5 tw-block tw-text-[0.8rem] tw-font-semibold tw-text-ink";

export const primaryBtn =
  "tw-inline-flex tw-w-full tw-cursor-pointer tw-items-center tw-justify-center tw-gap-2 tw-rounded-lg tw-border-0 tw-bg-forest tw-px-5 tw-py-3.5 tw-text-[0.95rem] tw-font-semibold tw-text-white tw-transition hover:tw-bg-forest-dark active:tw-scale-[.99] disabled:tw-cursor-not-allowed disabled:tw-opacity-60";

export const secondaryBtn =
  "tw-inline-flex tw-w-full tw-cursor-pointer tw-items-center tw-justify-center tw-gap-2 tw-rounded-lg tw-border tw-border-solid tw-border-rule tw-bg-white tw-px-5 tw-py-3.5 tw-text-[0.95rem] tw-font-semibold tw-text-ink tw-transition hover:tw-border-ink";

export function Spinner() {
  return <span aria-hidden="true" className="tw-h-4 tw-w-4 tw-animate-spin tw-rounded-full tw-border-2 tw-border-solid tw-border-white/40 tw-border-t-white" />;
}

export function SubmitButton({ busy, children, busyText, className = "" }) {
  return (
    <button type="submit" disabled={busy} className={`${primaryBtn} ${className}`}>
      {busy && <Spinner />}
      {busy ? busyText || children : children}
    </button>
  );
}

export function Field({ label, hint, children, htmlFor, className = "" }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={htmlFor} className={labelCls}>
          {label}
        </label>
      )}
      {children}
      {hint && <p className="tw-mb-0 tw-mt-1.5 tw-text-xs tw-text-ink-faint">{hint}</p>}
    </div>
  );
}

export function TextField({ label, hint, className, prefix, ...props }) {
  const id = useId();
  return (
    <Field label={label} hint={hint} htmlFor={id} className={className}>
      {prefix ? (
        <div className="tw-relative">
          <span className="tw-pointer-events-none tw-absolute tw-inset-y-0 tw-left-3.5 tw-flex tw-items-center tw-text-ink-faint">{prefix}</span>
          <input id={id} {...props} className={`${box} tw-pl-9`} />
        </div>
      ) : (
        <input id={id} {...props} className={box} />
      )}
    </Field>
  );
}

/** Searchable select over an array of objects. value/onChange use the option object itself. */
export function SelectField({ label, hint, options = [], getLabel = (o) => o.name, value, onChange, placeholder = "Select", className }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const wrap = useRef(null);
  const list = useRef(null);

  const filtered = useMemo(
    () => options.filter((o) => getLabel(o)?.toLowerCase().includes(query.toLowerCase())),
    [options, query]
  );

  useEffect(() => {
    if (!open) return;
    const close = (e) => wrap.current && !wrap.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  useEffect(() => {
    list.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const pick = (o) => {
    onChange(o);
    setOpen(false);
    setQuery("");
  };

  const onKey = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, filtered.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Enter" && open) { e.preventDefault(); filtered[active] && pick(filtered[active]); }
    else if (e.key === "Escape") setOpen(false);
  };

  return (
    <Field label={label} hint={hint} htmlFor={id} className={className}>
      <div ref={wrap} className="tw-relative">
        <input
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          autoComplete="off"
          value={open ? query : value ? getLabel(value) : ""}
          placeholder={value ? getLabel(value) : placeholder}
          onFocus={() => { setOpen(true); setActive(0); }}
          onClick={() => setOpen(true)}
          onChange={(e) => { setQuery(e.target.value); setActive(0); setOpen(true); }}
          onKeyDown={onKey}
          className={`${box} tw-cursor-pointer tw-pr-10 ${open && value ? "placeholder:tw-text-ink" : ""}`}
        />
        <i
          aria-hidden="true"
          className={`pi pi-chevron-down tw-pointer-events-none tw-absolute tw-right-3.5 tw-top-1/2 tw--translate-y-1/2 tw-text-xs tw-text-ink-faint tw-transition-transform ${open ? "tw-rotate-180" : ""}`}
        />
        {open && (
          <ul
            ref={list}
            role="listbox"
            className="tw-absolute tw-z-30 tw-mt-1.5 tw-max-h-64 tw-w-full tw-list-none tw-overflow-auto tw-rounded-lg tw-border tw-border-solid tw-border-rule tw-bg-white tw-p-1.5 tw-shadow-[0_18px_40px_-16px_rgba(14,15,12,.3)]"
          >
            {filtered.length === 0 && <li className="tw-px-3 tw-py-2.5 tw-text-sm tw-text-ink-faint">No matches</li>}
            {filtered.map((o, i) => {
              const selected = value && getLabel(value) === getLabel(o);
              return (
                <li
                  key={getLabel(o) + i}
                  role="option"
                  aria-selected={selected}
                  onMouseDown={(e) => { e.preventDefault(); pick(o); }}
                  onMouseEnter={() => setActive(i)}
                  className={`tw-flex tw-cursor-pointer tw-items-center tw-justify-between tw-rounded-md tw-px-3 tw-py-2.5 tw-text-[0.92rem] ${
                    i === active ? "tw-bg-paper-deep tw-text-ink" : "tw-text-ink-soft"
                  }`}
                >
                  {getLabel(o)}
                  {selected && <i className="pi pi-check tw-text-xs tw-text-forest" aria-hidden="true" />}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Field>
  );
}

export function PasswordField({ label = "Password", hint, className, ...props }) {
  const id = useId();
  const [show, setShow] = useState(false);
  return (
    <Field label={label} hint={hint} htmlFor={id} className={className}>
      <div className="tw-relative">
        <input id={id} type={show ? "text" : "password"} {...props} className={`${box} tw-pr-16`} />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="tw-absolute tw-inset-y-0 tw-right-1.5 tw-my-1.5 tw-cursor-pointer tw-rounded-md tw-border-0 tw-bg-transparent tw-px-2.5 tw-text-xs tw-font-semibold tw-text-ink-soft hover:tw-bg-paper-deep hover:tw-text-ink"
        >
          {show ? "Hide" : "Show"}
        </button>
      </div>
    </Field>
  );
}

// Mirrors the server-side rule: 8+ chars with upper, lower, digit and one of @$!%*?&
export const passwordRules = [
  { label: "8+ characters", test: (p) => p.length >= 8 },
  { label: "Uppercase", test: (p) => /[A-Z]/.test(p) },
  { label: "Lowercase", test: (p) => /[a-z]/.test(p) },
  { label: "Number", test: (p) => /\d/.test(p) },
  { label: "Symbol @$!%*?&", test: (p) => /[@$!%*?&]/.test(p) },
];
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

export function PasswordRules({ password }) {
  return (
    <ul className="tw-m-0 tw-flex tw-list-none tw-flex-wrap tw-gap-1.5 tw-p-0">
      {passwordRules.map((r) => {
        const ok = r.test(password);
        return (
          <li
            key={r.label}
            className={`tw-inline-flex tw-items-center tw-gap-1.5 tw-rounded-full tw-px-2.5 tw-py-1 tw-text-xs tw-font-medium tw-transition-colors ${
              ok ? "tw-bg-forest-light tw-text-forest" : "tw-bg-paper-deep tw-text-ink-faint"
            }`}
          >
            <i className={`pi ${ok ? "pi-check" : "pi-circle"} tw-text-[0.6rem]`} aria-hidden="true" />
            {r.label}
          </li>
        );
      })}
    </ul>
  );
}

/** Six separate digit boxes backed by one real input, so paste and SMS autofill work. */
export function OtpInput({ value, onChange, length = 6, autoFocus = true }) {
  const ref = useRef(null);
  const [focused, setFocused] = useState(false);
  useEffect(() => { autoFocus && ref.current?.focus(); }, []);
  return (
    <div className="tw-relative" onClick={() => ref.current?.focus()}>
      <input
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, length))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        inputMode="numeric"
        autoComplete="one-time-code"
        aria-label={`${length}-digit code`}
        className="tw-absolute tw-inset-0 tw-h-full tw-w-full tw-cursor-text tw-opacity-0"
      />
      <div className="tw-grid tw-gap-2" style={{ gridTemplateColumns: `repeat(${length}, minmax(0, 1fr))` }} aria-hidden="true">
        {Array.from({ length }).map((_, i) => {
          const current = focused && (i === value.length || (i === length - 1 && value.length === length));
          return (
            <div
              key={i}
              className={`tw-flex tw-aspect-[5/6] tw-items-center tw-justify-center tw-rounded-lg tw-border tw-border-solid tw-bg-white tw-font-serif tw-text-3xl tw-text-ink tw-transition ${
                current ? "tw-border-forest tw-ring-4 tw-ring-forest/10" : value[i] ? "tw-border-ink/40" : "tw-border-rule"
              }`}
            >
              {value[i] || ""}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Countdown for "resend code". Returns [secondsLeft, restart]. */
export function useCountdown(seconds = 60) {
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  return [left, () => setLeft(seconds)];
}

export function ResendLink({ left, onResend }) {
  return left > 0 ? (
    <span className="tw-text-sm tw-text-ink-faint">Resend code in 0:{String(left).padStart(2, "0")}</span>
  ) : (
    <button type="button" onClick={onResend} className="tw-cursor-pointer tw-border-0 tw-bg-transparent tw-p-0 tw-text-sm tw-font-semibold tw-text-forest tw-underline tw-underline-offset-4">
      Resend code
    </button>
  );
}

/** Modal used after registration to confirm the emailed code. */
export function OtpDialog({ open, onClose, email, otp, setOtp, onVerify, busy, left, onResend }) {
  useEffect(() => {
    if (!open) return;
    const esc = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", esc); document.body.style.overflow = ""; };
  }, [open]);

  if (!open) return null;
  return (
    <div className="tw-fixed tw-inset-0 tw-z-[1100] tw-flex tw-items-end tw-justify-center tw-bg-ink/50 tw-p-0 tw-backdrop-blur-[2px] sm:tw-items-center sm:tw-p-6" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="otp-title"
        onMouseDown={(e) => e.stopPropagation()}
        className="jv-rise tw-relative tw-w-full tw-max-w-md tw-rounded-t-2xl tw-bg-white tw-p-7 tw-shadow-2xl sm:tw-rounded-2xl sm:tw-p-9"
      >
        <button type="button" onClick={onClose} aria-label="Close" className="tw-absolute tw-right-4 tw-top-4 tw-flex tw-h-9 tw-w-9 tw-cursor-pointer tw-items-center tw-justify-center tw-rounded-full tw-border-0 tw-bg-transparent tw-text-ink-soft hover:tw-bg-paper-deep">
          <i className="pi pi-times" aria-hidden="true" />
        </button>
        <span className="tw-flex tw-h-12 tw-w-12 tw-items-center tw-justify-center tw-rounded-xl tw-bg-lime">
          <i className="pi pi-envelope tw-text-lg tw-text-ink" aria-hidden="true" />
        </span>
        <h2 id="otp-title" className="tw-mb-0 tw-mt-5 tw-font-serif tw-text-3xl tw-font-medium">Check your inbox</h2>
        <p className="tw-mb-0 tw-mt-2 tw-text-ink-soft">
          We sent a 6-digit code to <span className="tw-font-semibold tw-text-ink">{email}</span>.
        </p>
        <form
          className="tw-mt-7"
          onSubmit={(e) => { e.preventDefault(); onVerify(); }}
        >
          <OtpInput value={otp} onChange={setOtp} />
          <SubmitButton busy={busy} busyText="Verifying…" className="tw-mt-6">
            Verify and continue
          </SubmitButton>
        </form>
        <div className="tw-mt-5 tw-text-center">
          <ResendLink left={left} onResend={onResend} />
        </div>
      </div>
    </div>
  );
}

export function PhotoField({ label = "Profile photo", file, onChange, hint }) {
  const id = useId();
  const url = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => url && URL.revokeObjectURL(url), [url]);
  return (
    <Field label={label} hint={hint}>
      <label htmlFor={id} className="tw-flex tw-cursor-pointer tw-items-center tw-gap-4 tw-rounded-lg tw-border tw-border-dashed tw-border-rule tw-bg-white tw-p-3 tw-transition hover:tw-border-ink">
        <span className="tw-flex tw-h-14 tw-w-14 tw-shrink-0 tw-items-center tw-justify-center tw-overflow-hidden tw-rounded-full tw-bg-paper-deep">
          {url ? <img src={url} alt="" className="tw-h-full tw-w-full tw-object-cover" /> : <i className="pi pi-user tw-text-xl tw-text-ink-faint" aria-hidden="true" />}
        </span>
        <span className="tw-min-w-0">
          <span className="tw-block tw-truncate tw-text-sm tw-font-semibold tw-text-ink">{file ? file.name : "Upload a photo"}</span>
          <span className="tw-block tw-text-xs tw-text-ink-faint">JPG, PNG or AVIF</span>
        </span>
        <span className="tw-ml-auto tw-rounded-md tw-border tw-border-solid tw-border-rule tw-px-3 tw-py-1.5 tw-text-xs tw-font-semibold tw-text-ink">{file ? "Change" : "Browse"}</span>
      </label>
      <input id={id} type="file" accept=".jpg,.jpeg,.png,.avif" className="tw-sr-only" onChange={(e) => onChange(e.target.files[0] || null)} />
    </Field>
  );
}

export function FormSection({ n, title, children }) {
  return (
    <fieldset className="tw-m-0 tw-min-w-0 tw-border-0 tw-p-0">
      <legend className="tw-mb-5 tw-flex tw-w-full tw-items-center tw-gap-3 tw-p-0">
        <span className="tw-font-serif tw-text-lg tw-italic tw-text-forest">{n}</span>
        <span className="tw-text-[0.72rem] tw-font-semibold tw-uppercase tw-tracking-label tw-text-ink-soft">{title}</span>
        <span className="tw-h-px tw-flex-1 tw-bg-rule" />
      </legend>
      <div className="tw-grid tw-gap-4 sm:tw-grid-cols-2">{children}</div>
    </fieldset>
  );
}

export function Steps({ current, labels }) {
  return (
    <ol className="tw-m-0 tw-flex tw-list-none tw-items-center tw-gap-2 tw-p-0" aria-label="Progress">
      {labels.map((l, i) => {
        const state = i < current ? "done" : i === current ? "now" : "next";
        return (
          <li key={l} className="tw-flex tw-flex-1 tw-flex-col tw-gap-2" aria-current={state === "now" ? "step" : undefined}>
            <span className={`tw-h-1 tw-rounded-full ${state === "next" ? "tw-bg-rule" : "tw-bg-forest"}`} />
            <span className={`tw-text-xs tw-font-semibold ${state === "next" ? "tw-text-ink-faint" : "tw-text-ink"}`}>
              {state === "done" && <i className="pi pi-check tw-mr-1 tw-text-[0.6rem] tw-text-forest" aria-hidden="true" />}
              {l}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
