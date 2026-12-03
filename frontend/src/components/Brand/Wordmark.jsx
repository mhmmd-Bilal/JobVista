import React from "react";

// Typographic logo: replaces the clip-art PNG in the redesigned screens.
function Wordmark({ light = false, className = "" }) {
  return (
    <span
      className={`tw-inline-flex tw-items-baseline tw-gap-1.5 tw-font-serif tw-text-[1.65rem] tw-font-semibold tw-leading-none tw-tracking-tight ${
        light ? "tw-text-paper" : "tw-text-ink"
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className="tw-inline-block tw-h-2.5 tw-w-2.5 tw-translate-y-[-1px] tw-rotate-45 tw-bg-brass"
      />
      <span>
        Job<em className="tw-font-medium">Vista</em>
      </span>
    </span>
  );
}

export default Wordmark;
