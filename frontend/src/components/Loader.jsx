import React from "react";

const Loader = () => (
  <div role="status" aria-live="polite" className="tw-flex tw-min-h-[60vh] tw-flex-col tw-items-center tw-justify-center tw-gap-4">
    <span className="tw-relative tw-flex tw-h-10 tw-w-10 tw-items-center tw-justify-center">
      <span className="tw-absolute tw-inset-0 tw-animate-spin tw-rounded-full tw-border-[3px] tw-border-solid tw-border-rule tw-border-t-forest" />
      <span className="tw-h-2.5 tw-w-2.5 tw-rotate-45 tw-bg-brass" />
    </span>
    <span className="tw-text-sm tw-text-ink-faint">Loading…</span>
  </div>
);

export default Loader;
