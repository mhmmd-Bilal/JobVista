import React from "react";
import TimeAgo from "../../../Utils/TimeAgo";

export const inr = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(parseInt(n) || 0);

const label = "tw-m-0 tw-text-[0.7rem] tw-font-semibold tw-uppercase tw-tracking-label tw-text-ink-faint";

function Fact({ icon, title, children }) {
  return (
    <div className="tw-flex tw-gap-3 tw-rounded-xl tw-bg-paper-deep tw-p-4">
      <i className={`pi ${icon} tw-mt-0.5 tw-text-forest`} aria-hidden="true" />
      <div className="tw-min-w-0">
        <p className={label}>{title}</p>
        <div className="tw-mt-1 tw-text-[0.95rem] tw-font-semibold tw-text-ink">{children}</div>
      </div>
    </div>
  );
}

/** Full job view, shared by the jobs page side panel and the mobile job page. */
function JobDetail({ job, onToggleSave, onApply }) {
  if (!job) return null;
  const types = Array.isArray(job.jobType) ? job.jobType : job.jobType ? [job.jobType] : [];

  return (
    <article>
      <header className="tw-border-0 tw-border-b tw-border-solid tw-border-rule tw-pb-6">
        <div className="tw-flex tw-items-start tw-gap-4">
          <span className="tw-flex tw-h-14 tw-w-14 tw-shrink-0 tw-items-center tw-justify-center tw-rounded-xl tw-bg-lime tw-font-serif tw-text-2xl tw-font-semibold tw-text-ink">
            {job.company?.[0]?.toUpperCase()}
          </span>
          <div className="tw-min-w-0 tw-flex-1">
            <p className="tw-m-0 tw-text-sm tw-font-semibold tw-text-ink-soft">{job.company}</p>
            <h1 className="tw-m-0 tw-mt-1 tw-font-serif tw-text-3xl tw-font-medium tw-leading-tight tw-text-ink">{job.jobRole}</h1>
            <p className="tw-m-0 tw-mt-2 tw-flex tw-flex-wrap tw-items-center tw-gap-x-3 tw-gap-y-1 tw-text-sm tw-text-ink-faint">
              <span><i className="pi pi-map-marker tw-mr-1 tw-text-xs" aria-hidden="true" />{job.location}</span>
              <span>·</span>
              <span>{job.applicationCount ?? 0} applicants</span>
              <span>·</span>
              <span>Posted <TimeAgo createdAt={job.createdAt} /></span>
            </p>
          </div>
        </div>
        <div className="tw-mt-6 tw-flex tw-gap-2">
          <button
            type="button"
            onClick={onApply}
            className="tw-inline-flex tw-cursor-pointer tw-items-center tw-gap-2 tw-rounded-lg tw-border-0 tw-bg-forest tw-px-6 tw-py-3 tw-text-[0.95rem] tw-font-semibold tw-text-white tw-transition-colors hover:tw-bg-forest-dark"
          >
            Apply now <i className="pi pi-arrow-right tw-text-xs" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onToggleSave}
            aria-pressed={!!job.isSaved}
            className={`tw-inline-flex tw-cursor-pointer tw-items-center tw-gap-2 tw-rounded-lg tw-border tw-border-solid tw-px-4 tw-py-3 tw-text-[0.95rem] tw-font-semibold tw-transition ${
              job.isSaved ? "tw-border-forest tw-bg-forest-light tw-text-forest" : "tw-border-rule tw-bg-white tw-text-ink hover:tw-border-ink"
            }`}
          >
            <i className={`pi ${job.isSaved ? "pi-bookmark-fill" : "pi-bookmark"}`} aria-hidden="true" />
            {job.isSaved ? "Saved" : "Save"}
          </button>
        </div>
      </header>

      <section className="tw-py-6">
        <div className="tw-grid tw-gap-3 sm:tw-grid-cols-2">
          <Fact icon="pi-wallet" title="Pay">
            {inr(job.salaryRange?.minimum)} – {inr(job.salaryRange?.maximum)} <span className="tw-font-normal tw-text-ink-soft">/ year</span>
          </Fact>
          <Fact icon="pi-user" title="Experience">
            {job.experience?.minimum}–{job.experience?.maximum} years
          </Fact>
          <Fact icon="pi-briefcase" title="Job type">
            {types.join(", ") || "—"}
          </Fact>
          <Fact icon="pi-book" title="Education">
            {job.qualification || "—"}
          </Fact>
        </div>
      </section>

      {job.skills?.length > 0 && (
        <section className="tw-border-0 tw-border-t tw-border-solid tw-border-rule tw-py-6">
          <h2 className="tw-m-0 tw-font-sans tw-text-base tw-font-semibold">Skills</h2>
          <ul className="tw-m-0 tw-mt-3 tw-flex tw-list-none tw-flex-wrap tw-gap-2 tw-p-0">
            {job.skills.map((s, i) => (
              <li key={i} className="tw-rounded-full tw-border tw-border-solid tw-border-rule tw-bg-white tw-px-3 tw-py-1 tw-text-sm tw-text-ink">
                {s.skill}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="tw-border-0 tw-border-t tw-border-solid tw-border-rule tw-py-6">
        <h2 className="tw-m-0 tw-font-sans tw-text-base tw-font-semibold">About the role</h2>
        <p className="tw-m-0 tw-mt-3 tw-whitespace-pre-line tw-break-words tw-leading-relaxed tw-text-ink-soft">{job.description}</p>
      </section>

      {job.email && job.mobile && (
        <section className="tw-border-0 tw-border-t tw-border-solid tw-border-rule tw-py-6">
          <h2 className="tw-m-0 tw-font-sans tw-text-base tw-font-semibold">Contact the recruiter</h2>
          <p className="tw-m-0 tw-mt-3 tw-flex tw-flex-wrap tw-gap-x-6 tw-gap-y-1 tw-text-sm">
            <a href={`mailto:${job.email}`} className="tw-text-forest">{job.email}</a>
            <a href={`tel:${job.mobile}`} className="tw-text-forest">{job.mobile}</a>
          </p>
        </section>
      )}
    </article>
  );
}

export default JobDetail;
