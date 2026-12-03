import React from "react";

const tones = {
  selected: "tw-bg-forest-light tw-text-forest",
  hired: "tw-bg-forest-light tw-text-forest",
  rejected: "tw-bg-[#fdecea] tw-text-[#b42318]",
  applied: "tw-bg-paper-deep tw-text-ink-soft",
};

/** Application status pill used by both job seekers and recruiters. */
function StatusBadge({ status = "Applied" }) {
  const key = String(status).toLowerCase();
  const tone = tones[key] || "tw-bg-brass-light tw-text-[#9a3a17]";
  return (
    <span className={`tw-inline-flex tw-items-center tw-gap-1.5 tw-rounded-full tw-px-2.5 tw-py-1 tw-text-xs tw-font-semibold tw-capitalize ${tone}`}>
      <span className="tw-h-1.5 tw-w-1.5 tw-rounded-full tw-bg-current" aria-hidden="true" />
      {status}
    </span>
  );
}

export default StatusBadge;
