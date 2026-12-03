import React, { useEffect } from "react";

/** Plain accessible modal: Escape and backdrop close it, body scroll is locked while open. */
function Modal({ open, onClose, title, children, footer, size = "md" }) {
  useEffect(() => {
    if (!open) return;
    const esc = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", esc);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", esc);
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;
  const width = { sm: "sm:tw-max-w-md", md: "sm:tw-max-w-xl", lg: "sm:tw-max-w-3xl" }[size];

  return (
    <div className="tw-fixed tw-inset-0 tw-z-[1100] tw-flex tw-items-end tw-justify-center tw-bg-ink/50 tw-backdrop-blur-[2px] sm:tw-items-center sm:tw-p-6" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === "string" ? title : undefined}
        onMouseDown={(e) => e.stopPropagation()}
        className={`jv-rise tw-flex tw-max-h-[92vh] tw-w-full tw-flex-col tw-rounded-t-2xl tw-bg-white tw-shadow-2xl sm:tw-rounded-2xl ${width}`}
      >
        <div className="tw-flex tw-items-center tw-justify-between tw-gap-4 tw-border-0 tw-border-b tw-border-solid tw-border-rule tw-px-6 tw-py-4">
          <div className="tw-min-w-0 tw-font-serif tw-text-xl tw-font-medium tw-text-ink">{title}</div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="tw-flex tw-h-9 tw-w-9 tw-shrink-0 tw-cursor-pointer tw-items-center tw-justify-center tw-rounded-full tw-border-0 tw-bg-transparent tw-text-ink-soft hover:tw-bg-paper-deep hover:tw-text-ink"
          >
            <i className="pi pi-times" aria-hidden="true" />
          </button>
        </div>
        <div className="tw-overflow-y-auto tw-px-6 tw-py-5">{children}</div>
        {footer && <div className="tw-border-0 tw-border-t tw-border-solid tw-border-rule tw-px-6 tw-py-4">{footer}</div>}
      </div>
    </div>
  );
}

export default Modal;
