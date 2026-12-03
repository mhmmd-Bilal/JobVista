import React, { useState } from "react";
import { primaryBtn, secondaryBtn } from "../../../components/Auth/Fields";

const choice = (on) =>
  `tw-cursor-pointer tw-rounded-lg tw-border tw-border-solid tw-px-4 tw-py-2.5 tw-text-sm tw-font-medium tw-transition has-[:focus-visible]:tw-ring-4 has-[:focus-visible]:tw-ring-forest/15 ${
    on ? "tw-border-forest tw-bg-forest-light tw-text-forest" : "tw-border-rule tw-bg-white tw-text-ink-soft hover:tw-border-ink hover:tw-text-ink"
  }`;

function Answer({ question, value, onChange }) {
  if (question.questionType === "User Input") {
    return (
      <input
        type="text"
        placeholder="Your answer"
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        className="tw-block tw-w-full tw-rounded-lg tw-border tw-border-solid tw-border-rule tw-bg-white tw-px-3.5 tw-py-3 tw-text-[0.95rem] tw-text-ink tw-outline-none focus:tw-border-forest focus:tw-ring-4 focus:tw-ring-forest/10"
      />
    );
  }
  const options = question.questionType === "Yes/No" ? ["Yes", "No"] : question.options || [];
  return (
    <div className="tw-flex tw-flex-wrap tw-gap-2" role="radiogroup">
      {options.map((o) => (
        <label key={o} className={choice(value === o)}>
          <input type="radio" name={question.question} value={o} checked={value === o} onChange={() => onChange(o)} className="tw-sr-only" />
          {o}
        </label>
      ))}
    </div>
  );
}

function FormTwo({ setActiveForm, questions, setUserAnswers, userAnswers }) {
  const [error, setError] = useState(null);

  const setAnswer = (question, answer) =>
    setUserAnswers((prev) => {
      const i = prev.findIndex((a) => a.question === question);
      if (i === -1) return [...prev, { question, answer }];
      const next = [...prev];
      next[i] = { question, answer };
      return next;
    });

  const next = (e) => {
    e.preventDefault();
    const unanswered = questions.filter((q) => !userAnswers.find((a) => a.question === q.question && String(a.answer).trim()));
    if (unanswered.length > 0) return setError("Please answer every question.");
    setActiveForm("experience");
  };

  return (
    <form onSubmit={next} noValidate className="tw-space-y-6">
      <ol className="tw-m-0 tw-list-none tw-space-y-6 tw-p-0">
        {questions.map((q, i) => (
          <li key={i} className="tw-border-0 tw-border-b tw-border-solid tw-border-rule tw-pb-6 last:tw-border-0 last:tw-pb-0">
            <p className="tw-m-0 tw-mb-3 tw-flex tw-gap-3 tw-font-semibold tw-text-ink">
              <span className="tw-font-serif tw-italic tw-text-forest">{i + 1}.</span>
              {q.question}
            </p>
            <Answer question={q} value={userAnswers.find((a) => a.question === q.question)?.answer} onChange={(v) => setAnswer(q.question, v)} />
          </li>
        ))}
      </ol>
      {error && (
        <p role="alert" className="tw-m-0 tw-text-sm tw-font-medium tw-text-[#b42318]">
          {error}
        </p>
      )}
      <div className="tw-grid tw-gap-3 sm:tw-grid-cols-[1fr_2fr]">
        <button type="button" onClick={() => setActiveForm("resume")} className={secondaryBtn}>
          Back
        </button>
        <button type="submit" className={primaryBtn}>
          Continue
        </button>
      </div>
    </form>
  );
}

export default FormTwo;
