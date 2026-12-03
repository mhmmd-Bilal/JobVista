import React from "react";
import { TextField, SubmitButton, secondaryBtn } from "../../../components/Auth/Fields";

function FormThree({ title, setTitle, company, setCompany, onBack, handleSubmit, busy }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit();
      }}
      noValidate
      className="tw-space-y-5"
    >
      <div className="tw-grid tw-gap-4 sm:tw-grid-cols-2">
        <TextField label="Job title" placeholder="e.g. Sales intern" value={title} onChange={(e) => setTitle(e.target.value)} />
        <TextField label="Company" placeholder="e.g. Acme Retail" value={company} onChange={(e) => setCompany(e.target.value)} />
      </div>
      <p className="tw-m-0 tw-text-sm tw-text-ink-faint">No past job yet? Leave these blank and submit.</p>
      <div className="tw-grid tw-gap-3 tw-pt-2 sm:tw-grid-cols-[1fr_2fr]">
        <button type="button" onClick={onBack} className={secondaryBtn}>
          Back
        </button>
        <SubmitButton busy={busy} busyText="Submitting…">
          Submit application
        </SubmitButton>
      </div>
    </form>
  );
}

export default FormThree;
