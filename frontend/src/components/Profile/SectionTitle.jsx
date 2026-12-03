import React from "react";

function SectionTitle({ title, hint, action }) {
  return (
    <div className="tw-mb-4 tw-flex tw-items-end tw-justify-between tw-gap-4">
      <div>
        <h2 className="tw-m-0 tw-font-serif tw-text-2xl tw-font-medium tw-text-ink">{title}</h2>
        {hint && <p className="tw-m-0 tw-mt-1 tw-text-sm tw-text-ink-soft">{hint}</p>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ icon = "pi-inbox", title, body, action }) {
  return (
    <div className="tw-rounded-xl tw-border tw-border-dashed tw-border-rule tw-px-6 tw-py-12 tw-text-center">
      <span className="tw-mx-auto tw-flex tw-h-11 tw-w-11 tw-items-center tw-justify-center tw-rounded-xl tw-bg-paper-deep">
        <i className={`pi ${icon} tw-text-ink-soft`} aria-hidden="true" />
      </span>
      <p className="tw-m-0 tw-mt-4 tw-font-semibold tw-text-ink">{title}</p>
      {body && <p className="tw-mx-auto tw-m-0 tw-mt-1 tw-max-w-sm tw-text-sm tw-text-ink-soft">{body}</p>}
      {action && <div className="tw-mt-5">{action}</div>}
    </div>
  );
}

export default SectionTitle;
