import React, { useState } from "react";
import { primaryBtn } from "../../../components/Auth/Fields";

function FormFirst({ resume, setResume, setActiveForm, questions }) {
  const [error, setError] = useState(null);
  const [drag, setDrag] = useState(false);

  const take = (file) => {
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Please upload a PDF.");
      return;
    }
    setError(null);
    setResume(file);
  };

  const next = (e) => {
    e.preventDefault();
    if (!resume) return setError("Please add your resume to continue.");
    setActiveForm(Array.isArray(questions) && questions.length > 0 ? "second" : "experience");
  };

  return (
    <form onSubmit={next} noValidate className="tw-space-y-6">
      <label
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); take(e.dataTransfer.files[0]); }}
        className={`tw-flex tw-cursor-pointer tw-flex-col tw-items-center tw-justify-center tw-rounded-2xl tw-border-2 tw-border-dashed tw-px-6 tw-py-10 tw-text-center tw-transition ${
          drag ? "tw-border-forest tw-bg-forest-light" : resume ? "tw-border-forest/40 tw-bg-forest-light/50" : "tw-border-rule tw-bg-paper-deep/60 hover:tw-border-ink/40"
        }`}
      >
        <span className={`tw-flex tw-h-12 tw-w-12 tw-items-center tw-justify-center tw-rounded-xl ${resume ? "tw-bg-forest tw-text-white" : "tw-bg-white tw-text-ink"}`}>
          <i className={`pi ${resume ? "pi-file-pdf" : "pi-upload"}`} aria-hidden="true" />
        </span>
        {resume ? (
          <>
            <span className="tw-mt-4 tw-max-w-full tw-truncate tw-font-semibold tw-text-ink">{resume.name}</span>
            <span className="tw-mt-1 tw-text-sm tw-text-ink-soft">
              {(resume.size / 1024).toFixed(0)} KB · <span className="tw-font-semibold tw-text-forest tw-underline">Replace</span>
            </span>
          </>
        ) : (
          <>
            <span className="tw-mt-4 tw-font-semibold tw-text-ink">Drop your resume here, or browse</span>
            <span className="tw-mt-1 tw-text-sm tw-text-ink-faint">PDF, up to a few MB</span>
          </>
        )}
        <input type="file" accept=".pdf,application/pdf" className="tw-sr-only" onChange={(e) => take(e.target.files[0])} />
      </label>
      {error && (
        <p role="alert" className="tw-m-0 tw-text-sm tw-font-medium tw-text-[#b42318]">
          {error}
        </p>
      )}
      <button type="submit" className={primaryBtn}>
        Continue
      </button>
    </form>
  );
}

export default FormFirst;
