import React from "react";
import { useNavigate } from "react-router-dom";

import TimeAgo from "../../../Utils/TimeAgo";

import "bootstrap/dist/css/bootstrap.min.css";

const inr = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(parseInt(n));

function JobCard({ job, handleJobClick, active = false }) {
  const navigate = useNavigate();

  // Mobile has no side panel, so open the job page instead.
  const open = () =>
    window.innerWidth <= 767 ? navigate(`/viewJob/${job._id}`) : handleJobClick(job);

  return (
    <button
      type="button"
      onClick={open}
      aria-current={active || undefined}
      className={`tw-group tw-relative tw-mb-3 tw-block tw-w-full tw-cursor-pointer tw-overflow-hidden tw-rounded-xl tw-border tw-border-solid tw-bg-white tw-px-5 tw-py-4 tw-text-left tw-transition ${
        active ? "tw-border-forest tw-ring-4 tw-ring-forest/10" : "tw-border-rule hover:tw-border-ink"
      }`}
    >
      {active && <span className="tw-absolute tw-inset-y-0 tw-left-0 tw-w-1 tw-bg-forest" aria-hidden="true" />}
      <div className="tw-flex tw-items-baseline tw-justify-between tw-gap-4">
        <p className="tw-m-0 tw-truncate tw-text-[0.7rem] tw-font-semibold tw-uppercase tw-tracking-label tw-text-ink-faint">
          {job.company}
        </p>
        <span className="tw-shrink-0 tw-text-xs tw-text-ink-faint">
          <TimeAgo createdAt={job.createdAt}></TimeAgo>
        </span>
      </div>
      <h3 className="tw-mb-0 tw-mt-1.5 tw-font-serif tw-text-xl tw-font-medium tw-leading-snug tw-text-ink group-hover:tw-text-forest">
        {job.jobRole}
      </h3>
      <p className="tw-mb-0 tw-mt-2 tw-text-sm tw-text-ink-soft">
        {job.experience.minimum}–{job.experience.maximum} yrs experience
        <span className="tw-mx-2 tw-text-rule">|</span>
        <span className="tw-font-medium tw-text-ink">
          {inr(job.salaryRange.minimum)} – {inr(job.salaryRange.maximum)}
        </span>{" "}
        {job.rate}
      </p>
    </button>
  );
}

export default JobCard;
