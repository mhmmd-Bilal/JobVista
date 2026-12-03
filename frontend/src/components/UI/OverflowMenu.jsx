import React, { useEffect, useRef, useState } from "react";

/** "⋯" button with a small menu. items: [{ label, icon, onClick, danger }] */
function OverflowMenu({ items, label = "More actions" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div ref={ref} className="tw-relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        className="tw-flex tw-h-9 tw-w-9 tw-cursor-pointer tw-items-center tw-justify-center tw-rounded-full tw-border-0 tw-bg-transparent tw-text-ink-faint hover:tw-bg-paper-deep hover:tw-text-ink"
      >
        <i className="pi pi-ellipsis-h" aria-hidden="true" />
      </button>
      {open && (
        <div role="menu" className="tw-absolute tw-right-0 tw-z-20 tw-mt-1 tw-min-w-[160px] tw-rounded-lg tw-border tw-border-solid tw-border-rule tw-bg-white tw-p-1 tw-shadow-[0_18px_40px_-16px_rgba(14,15,12,.3)]">
          {items.map((it) => (
            <button
              key={it.label}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                it.onClick();
              }}
              className={`tw-flex tw-w-full tw-cursor-pointer tw-items-center tw-gap-2.5 tw-rounded-md tw-border-0 tw-bg-transparent tw-px-3 tw-py-2 tw-text-left tw-text-sm tw-font-medium hover:tw-bg-paper-deep ${
                it.danger ? "tw-text-[#b42318]" : "tw-text-ink"
              }`}
            >
              {it.icon && <i className={`pi ${it.icon} tw-text-xs`} aria-hidden="true" />}
              {it.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default OverflowMenu;
