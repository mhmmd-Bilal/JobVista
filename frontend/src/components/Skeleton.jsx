import React from "react";

const bar = "tw-rounded-md tw-bg-[#ecece7]";

/** Placeholder card shown while a list or detail view loads. */
export default function SkeletonUi({ rows = 4 }) {
  return (
    <div aria-hidden="true" className="tw-animate-pulse tw-space-y-3 tw-rounded-2xl tw-border tw-border-solid tw-border-rule tw-bg-white tw-p-5">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="tw-flex tw-items-center tw-gap-4 tw-py-1.5">
          <div className="tw-h-12 tw-w-12 tw-shrink-0 tw-rounded-xl tw-bg-[#ecece7]" />
          <div className="tw-flex-1 tw-space-y-2">
            <div className={`${bar} tw-h-3.5 tw-w-2/3`} />
            <div className={`${bar} tw-h-3 tw-w-1/3`} />
          </div>
        </div>
      ))}
    </div>
  );
}
