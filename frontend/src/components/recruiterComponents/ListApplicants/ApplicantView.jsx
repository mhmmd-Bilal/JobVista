import React from "react";
import { Link } from "react-router-dom";
import { RESUME_PATH } from "../../../Utils/URL";
import { avatarOf } from "../../Feed/PostView";
import StatusBadge from "../../UI/StatusBadge";
import { EmptyState } from "../../Profile/SectionTitle";

const FINAL = ["selected", "rejected"];

function ApplicantView({ selectedApplicant, changeStatus, handleChange }) {
  if (!selectedApplicant) {
    return (
      <section className="tw-rounded-2xl tw-border tw-border-solid tw-border-rule tw-bg-white tw-p-6">
        <EmptyState icon="pi-user" title="No applicant selected" body="Choose someone from the list to see their answers and resume." />
      </section>
    );
  }

  const o = selectedApplicant.ownerDetails || {};
  const status = selectedApplicant.applicationStatus;
  const decided = FINAL.includes(String(status).toLowerCase());
  const resume = selectedApplicant.resume ? RESUME_PATH + selectedApplicant.resume : null;

  return (
    <section className="tw-min-w-0 tw-rounded-2xl tw-border tw-border-solid tw-border-rule tw-bg-white">
      <header className="tw-flex tw-flex-wrap tw-items-center tw-gap-4 tw-border-0 tw-border-b tw-border-solid tw-border-rule tw-p-6">
        <img src={avatarOf(o.profileImg)} alt="" className="tw-h-16 tw-w-16 tw-rounded-full tw-object-cover" />
        <div className="tw-min-w-0 tw-flex-1">
          <h2 className="tw-m-0 tw-font-serif tw-text-2xl tw-font-medium">
            {o.firstName} {o.lastName}
          </h2>
          {o.title && <p className="tw-m-0 tw-mt-0.5 tw-text-ink-soft">{o.title}</p>}
          <div className="tw-mt-2 tw-flex tw-flex-wrap tw-items-center tw-gap-3 tw-text-sm">
            <StatusBadge status={status} />
            <Link to={`/visitsprofile/${o._id}`} className="tw-font-semibold tw-text-forest">
              View profile
            </Link>
            {o.email && (
              <a href={`mailto:${o.email}`} className="tw-text-ink-soft">
                {o.email}
              </a>
            )}
          </div>
        </div>
        {!decided && (
          <div className="tw-w-full sm:tw-w-56">
            <label htmlFor="change-status" className="tw-mb-1.5 tw-block tw-text-xs tw-font-semibold tw-text-ink-soft">
              Move to
            </label>
            <select
              id="change-status"
              value=""
              onChange={(e) => e.target.value && handleChange(e.target.value, selectedApplicant._id)}
              className="tw-w-full tw-cursor-pointer tw-rounded-lg tw-border tw-border-solid tw-border-rule tw-bg-white tw-px-3 tw-py-2.5 tw-text-sm tw-font-medium tw-capitalize tw-outline-none focus:tw-border-forest"
            >
              <option value="" disabled>
                Change status…
              </option>
              {changeStatus.map((s) => (
                <option key={s.name} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </header>

      {selectedApplicant.questionReply?.length > 0 && (
        <div className="tw-border-0 tw-border-b tw-border-solid tw-border-rule tw-p-6">
          <h3 className="tw-m-0 tw-font-sans tw-text-base tw-font-semibold">Screening answers</h3>
          <dl className="tw-m-0 tw-mt-4 tw-space-y-4">
            {selectedApplicant.questionReply.map((q, i) => (
              <div key={i}>
                <dt className="tw-text-sm tw-font-semibold tw-text-ink">{q.question}</dt>
                <dd className="tw-m-0 tw-mt-1 tw-whitespace-pre-line tw-break-words tw-rounded-lg tw-bg-paper-deep tw-px-4 tw-py-3 tw-text-sm tw-text-ink-soft">{q.answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      <div className="tw-p-6">
        <div className="tw-flex tw-items-center tw-justify-between tw-gap-3">
          <h3 className="tw-m-0 tw-font-sans tw-text-base tw-font-semibold">Resume</h3>
          {resume && (
            <a href={resume} target="_blank" rel="noreferrer" className="tw-text-sm tw-font-semibold tw-text-forest">
              Open in new tab ↗
            </a>
          )}
        </div>
        {resume ? (
          <embed src={resume} type="application/pdf" className="tw-mt-4 tw-h-[640px] tw-w-full tw-rounded-lg tw-border tw-border-solid tw-border-rule" />
        ) : (
          <p className="tw-m-0 tw-mt-3 tw-text-sm tw-text-ink-faint">No resume attached.</p>
        )}
      </div>
    </section>
  );
}

export default ApplicantView;
