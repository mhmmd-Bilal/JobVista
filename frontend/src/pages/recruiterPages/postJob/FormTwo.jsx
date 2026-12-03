import React, { useState } from "react";
import { TextField } from "../../../components/Auth/Fields";
import { ErrorBox, StepNav, groupTitle, chip } from "./WizardBits";

const jobTypes = ["Freelance", "Remote", "Full-Time", "Part-Time", "Temporary", "Internship"];

function FormTwo({ setActiveForm, jobType, setJobType, setDeadline, deadline, isDeadline, setIsDeadline, setDescription, description }) {
  const [errors, setErrors] = useState([]);

  const toggle = (t) => setJobType(jobType.includes(t) ? jobType.filter((x) => x !== t) : [...jobType, t]);

  const next = () => {
    const e = [];
    if (jobType.length === 0) e.push("Pick at least one job type");
    if (isDeadline === null) e.push("Say whether there's an application deadline");
    if (isDeadline === "Yes" && (!deadline || new Date(deadline) <= new Date())) e.push("Choose a deadline in the future");
    if (!description?.trim()) e.push("Add a job description");
    setErrors(e);
    if (e.length === 0) setActiveForm("third");
  };

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="tw-space-y-8">
      <fieldset className="tw-m-0 tw-border-0 tw-p-0">
        <legend className={groupTitle}>Job type</legend>
        <div className="tw-flex tw-flex-wrap tw-gap-2">
          {jobTypes.map((t) => {
            const on = jobType.includes(t);
            return (
              <label key={t} className={chip(on)}>
                <input type="checkbox" className="tw-sr-only" checked={on} onChange={() => toggle(t)} />
                <i className={`pi ${on ? "pi-check" : "pi-plus"} tw-text-[0.65rem]`} aria-hidden="true" />
                {t}
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="tw-m-0 tw-border-0 tw-p-0">
        <legend className={groupTitle}>Is there an application deadline?</legend>
        <div className="tw-flex tw-flex-wrap tw-items-end tw-gap-3">
          {["Yes", "No"].map((v) => (
            <label key={v} className={chip(isDeadline === v)}>
              <input type="radio" name="has-deadline" className="tw-sr-only" checked={isDeadline === v} onChange={() => setIsDeadline(v)} />
              {v}
            </label>
          ))}
          {isDeadline === "Yes" && (
            <TextField label="Deadline" type="date" min={today} value={deadline} onChange={(e) => setDeadline(e.target.value)} className="tw-w-56" />
          )}
        </div>
      </fieldset>

      <div>
        <label htmlFor="job-desc" className={`${groupTitle} tw-block`}>
          Job description
        </label>
        <textarea
          id="job-desc"
          rows={9}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What will this person do? What will they learn? What makes your team a good place to start?"
          className="tw-block tw-w-full tw-resize-y tw-rounded-lg tw-border tw-border-solid tw-border-rule tw-bg-white tw-p-4 tw-text-[0.95rem] tw-leading-relaxed tw-text-ink tw-outline-none placeholder:tw-text-ink-faint focus:tw-border-forest focus:tw-ring-4 focus:tw-ring-forest/10"
        />
        <p className="tw-m-0 tw-mt-1.5 tw-text-right tw-text-xs tw-text-ink-faint">{description.length} characters</p>
      </div>

      <ErrorBox errors={errors} />
      <StepNav onBack={() => setActiveForm("first")} onNext={next} />
    </div>
  );
}

export default FormTwo;
