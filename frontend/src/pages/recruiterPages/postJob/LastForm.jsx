import React, { useState } from "react";
import { TextField, SelectField, secondaryBtn } from "../../../components/Auth/Fields";
import { ErrorBox, StepNav, groupTitle } from "./WizardBits";

const typeOptions = ["Yes/No", "List Options", "User Input"].map((t) => ({ label: t, value: t }));
const countOptions = Array.from({ length: 5 }, (_, i) => ({ label: String(i + 1), value: i + 1 }));
const byLabel = (o) => o.label;
const blank = { question: "", expectedAns: "", questionType: null, options: [], optionCount: null };

function LastForm({ setActiveForm, setQuestions, questions, setContactAllowed, contactAllowed, createPost }) {
  const [current, setCurrent] = useState(blank);
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);
  const isList = current.questionType?.value === "List Options";

  const addQuestion = () => {
    const e = [];
    if (!current.question.trim()) e.push("Write the question");
    if (!current.questionType) e.push("Choose how applicants answer");
    if (isList && (!current.optionCount || current.options.slice(0, current.optionCount.value).some((o) => !o?.trim())))
      e.push("Fill in every answer option");
    setErrors(e);
    if (e.length) return;

    setQuestions([
      ...(Array.isArray(questions) ? questions : []),
      {
        question: current.question.trim(),
        expectedAns: current.expectedAns || null,
        questionType: current.questionType.value,
        options: isList ? current.options.slice(0, current.optionCount.value) : null,
        optionCount: isList ? current.optionCount.value : null,
      },
    ]);
    setCurrent(blank);
  };

  const publish = async () => {
    setBusy(true);
    try {
      await createPost();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="tw-space-y-8">
      <label className="tw-flex tw-cursor-pointer tw-items-start tw-gap-3 tw-rounded-xl tw-border tw-border-solid tw-border-rule tw-p-4 has-[:checked]:tw-border-forest has-[:checked]:tw-bg-forest-light/50">
        <input type="checkbox" checked={!!contactAllowed} onChange={() => setContactAllowed(!contactAllowed)} className="tw-mt-1 tw-h-4 tw-w-4 tw-accent-[#0d5c46]" />
        <span>
          <span className="tw-block tw-font-semibold tw-text-ink">Show my contact details on this job</span>
          <span className="tw-block tw-text-sm tw-text-ink-soft">Applicants will see your email and phone number.</span>
        </span>
      </label>

      <section>
        <h3 className={groupTitle}>Screening questions (optional)</h3>
        <div className="tw-rounded-xl tw-bg-paper-deep tw-p-5">
          <div className="tw-grid tw-gap-4 sm:tw-grid-cols-2">
            <TextField label="Question" placeholder="e.g. Can you start within 2 weeks?" value={current.question} onChange={(e) => setCurrent({ ...current, question: e.target.value })} className="sm:tw-col-span-2" />
            <SelectField
              label="Answer type"
              options={typeOptions}
              getLabel={byLabel}
              value={current.questionType}
              onChange={(o) => setCurrent({ ...current, questionType: o, options: [], optionCount: null })}
              placeholder="Choose"
            />
            <TextField label="Expected answer (optional)" value={current.expectedAns || ""} onChange={(e) => setCurrent({ ...current, expectedAns: e.target.value })} />
            {isList && (
              <SelectField label="Number of options" options={countOptions} getLabel={byLabel} value={current.optionCount} onChange={(o) => setCurrent({ ...current, optionCount: o })} placeholder="How many?" />
            )}
          </div>
          {isList && current.optionCount && (
            <div className="tw-mt-4 tw-grid tw-gap-3 sm:tw-grid-cols-3">
              {Array.from({ length: current.optionCount.value }, (_, i) => (
                <TextField
                  key={i}
                  label={`Option ${i + 1}`}
                  value={current.options[i] || ""}
                  onChange={(e) => {
                    const options = [...current.options];
                    options[i] = e.target.value;
                    setCurrent({ ...current, options });
                  }}
                />
              ))}
            </div>
          )}
          <button type="button" onClick={addQuestion} className={`${secondaryBtn} tw-mt-4 !tw-w-auto !tw-px-5 !tw-py-2.5`}>
            <i className="pi pi-plus tw-text-xs" aria-hidden="true" /> Add question
          </button>
        </div>

        {questions?.length > 0 && (
          <ol className="tw-m-0 tw-mt-4 tw-list-none tw-space-y-2 tw-p-0">
            {questions.map((q, index) => (
              <li key={index} className="tw-flex tw-items-center tw-gap-3 tw-rounded-xl tw-border tw-border-solid tw-border-rule tw-bg-white tw-px-4 tw-py-3">
                <span className="tw-font-serif tw-italic tw-text-forest">{index + 1}.</span>
                <span className="tw-min-w-0 tw-flex-1">
                  <span className="tw-block tw-truncate tw-font-medium tw-text-ink">{q.question}</span>
                  <span className="tw-block tw-text-xs tw-text-ink-faint">
                    {q.questionType}
                    {q.options?.length ? `: ${q.options.join(" / ")}` : ""}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setQuestions(questions.filter((_, i) => i !== index))}
                  aria-label={`Remove question ${index + 1}`}
                  className="tw-flex tw-h-8 tw-w-8 tw-cursor-pointer tw-items-center tw-justify-center tw-rounded-full tw-border-0 tw-bg-transparent tw-text-ink-faint hover:tw-bg-paper-deep hover:tw-text-[#b42318]"
                >
                  <i className="pi pi-times tw-text-xs" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ol>
        )}
      </section>

      <ErrorBox errors={errors} />
      <StepNav onBack={() => setActiveForm("third")} onNext={publish} nextLabel="Publish job" busy={busy} />
    </div>
  );
}

export default LastForm;
