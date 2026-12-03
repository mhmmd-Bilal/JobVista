import React from "react";
import { primaryBtn, secondaryBtn } from "../../../components/Auth/Fields";

/** Validation summary shown above a step's buttons. */
export function ErrorBox({ errors }) {
  if (!errors?.length) return null;
  return (
    <div role="alert" className="tw-rounded-xl tw-border tw-border-solid tw-border-[#f1c7c2] tw-bg-[#fdf3f2] tw-p-4">
      <p className="tw-m-0 tw-flex tw-items-center tw-gap-2 tw-text-sm tw-font-semibold tw-text-[#912018]">
        <i className="pi pi-exclamation-circle" aria-hidden="true" /> A few things need your attention
      </p>
      <ul className="tw-m-0 tw-mt-2 tw-space-y-1 tw-pl-6 tw-text-sm tw-text-[#912018]">
        {[...new Set(errors)].map((e) => (
          <li key={e}>{e}</li>
        ))}
      </ul>
    </div>
  );
}

export function StepNav({ onBack, onNext, nextLabel = "Continue", busy }) {
  return (
    <div className="tw-flex tw-items-center tw-justify-between tw-gap-3 tw-border-0 tw-border-t tw-border-solid tw-border-rule tw-pt-6">
      {onBack ? (
        <button type="button" onClick={onBack} className={`${secondaryBtn} !tw-w-auto !tw-px-5 !tw-py-2.5`}>
          <i className="pi pi-arrow-left tw-text-xs" aria-hidden="true" /> Back
        </button>
      ) : (
        <span />
      )}
      <button type="button" onClick={onNext} disabled={busy} className={`${primaryBtn} !tw-w-auto !tw-px-6 !tw-py-2.5`}>
        {busy ? "Publishing…" : nextLabel} {!busy && <i className="pi pi-arrow-right tw-text-xs" aria-hidden="true" />}
      </button>
    </div>
  );
}

export const groupTitle = "tw-m-0 tw-mb-4 tw-font-sans tw-text-base tw-font-semibold tw-text-ink";

export const chip = (on) =>
  `tw-inline-flex tw-cursor-pointer tw-items-center tw-gap-2 tw-rounded-full tw-border tw-border-solid tw-px-4 tw-py-2 tw-text-sm tw-font-medium tw-transition has-[:focus-visible]:tw-ring-4 has-[:focus-visible]:tw-ring-forest/15 ${
    on ? "tw-border-forest tw-bg-forest tw-text-white" : "tw-border-rule tw-bg-white tw-text-ink-soft hover:tw-border-ink hover:tw-text-ink"
  }`;
