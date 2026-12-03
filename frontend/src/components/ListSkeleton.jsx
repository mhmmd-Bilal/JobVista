import React from "react";

/** Compact placeholder for people lists (chat, connections). */
export default function ListSkeleton({ rows = 5 }) {
  return (
    <ul aria-hidden="true" className="tw-m-0 tw-animate-pulse tw-list-none tw-space-y-4 tw-p-0">
      {Array.from({ length: rows }).map((_, i) => (
        <li key={i} className="tw-flex tw-items-center tw-gap-3">
          <div className="tw-h-11 tw-w-11 tw-shrink-0 tw-rounded-full tw-bg-[#ecece7]" />
          <div className="tw-flex-1 tw-space-y-2">
            <div className="tw-h-3 tw-w-1/2 tw-rounded-md tw-bg-[#ecece7]" />
            <div className="tw-h-3 tw-w-3/4 tw-rounded-md tw-bg-[#ecece7]" />
          </div>
        </li>
      ))}
    </ul>
  );
}
